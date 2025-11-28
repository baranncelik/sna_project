const Admins = require("../models/admin");

exports.getLogin = (req,res,next) =>{
    // Zaten giriş yapmışsa dashboard'a yönlendir
    if (req.session && req.session.isAuthenticated) {
        return res.redirect("/admin/dashboard");
    }
    
    res.render("admin/login",{
        path : "/admin/login"
    })
};

exports.postLogin = async(req,res) =>{
    const {username , password} = req.body;

try{
    const admin = await Admins.findOne({where : {username : username}});
    if (!admin) {
            return res.status(401).render("admin/login", {
                path: "/admin/login",
                errorMessage: "Kullanıcı adınız veya şifreniz hatalıdır."
            });
        }
    if(password == admin.password){
        // Session oluştur
        req.session.isAuthenticated = true;
        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;
        
        return req.session.save((err) => {
            if (err) {
                console.error('Session kaydetme hatası:', err);
            }
            return res.redirect("/admin/dashboard");
        });
        } else {
            return res.status(401).render("admin/login", {
                path: "/admin/login",
                errorMessage: "Kullanıcı adınız veya şifreniz hatalıdır."
            });
    }

}catch (err) {
        console.error('Login hatası:', err);
        return res.status(500).render("admin/login", {
            path: "/admin/login",
            errorMessage: "Sunucu hatası oluştu."
        });
    }
};

exports.getLogout = (req, res, next) => {
    if (req.session) {
        req.session.destroy(err => {
            if (err) return next(err);
            res.clearCookie("connect.sid");
            return res.redirect("/admin/login");
        });
    } else {
        return res.redirect("/admin/login");
    }
};











exports.getAdmin = async (req, res, next) => {
    try {
        const Students = require("../models/students");
        const Connections = require("../models/connections");
        const { Sequelize } = require("sequelize");

        const students = await Students.findAll({
            attributes: ['id', 'name', 'surname', 'class_year', 'department'],
            raw: true
        });

        const connections = await Connections.findAll({
            attributes: ['source_student_id', 'target_name_text', 'target_class_year', 'target_department'],
            raw: true
        });



        const nodes = students.map(student => ({
            id: student.id,
            label: `${student.name} ${student.surname}`,
            group: student.class_year,
            title: `${student.name} ${student.surname} (Sınıf: ${student.class_year}, Bölüm: ${student.department})`,
            department: student.department,
            isRegistered: true
        }));

        const studentMap = new Map();
        students.forEach(student => {
            const fullNameLower = `${student.name} ${student.surname}`.toLowerCase().trim();
            const deptLower = student.department.toLowerCase().trim();
            studentMap.set(student.id, { name: fullNameLower, id: student.id, department: deptLower });
            studentMap.set(fullNameLower, student.id);
        });

        const virtualNodes = new Map(); 
        let nextVirtualId = 10000; 

        const edges = [];
        
        connections.forEach(conn => {
            const targetNameOriginal = conn.target_name_text.trim();
            const targetNameLower = targetNameOriginal.toLowerCase().trim();
            const targetDeptLower = (conn.target_department || "").toLowerCase().trim();
            const sourceId = conn.source_student_id;
            
            let targetId = null;
            let matchedByDefault = false;
            
            // Öncelik 1: Varsayılan bölümlerde ara (exact match)
            for (const student of students) {
                const fullName = `${student.name} ${student.surname}`.toLowerCase().trim();
                const firstName = student.name.toLowerCase().trim();
                const lastName = student.surname.toLowerCase().trim();
                const studentDept = student.department.toLowerCase().trim();
                
                // İsim eşleşmesi varsa
                const nameMatches = fullName === targetNameLower || 
                    firstName === targetNameLower || 
                    lastName === targetNameLower ||
                    fullName.includes(targetNameLower) ||
                    targetNameLower.includes(fullName);
                
                if (nameMatches) {
                    // Bölüm de eşleşiyorsa mükemmel
                    if (studentDept === targetDeptLower) {
                        targetId = student.id;
                        matchedByDefault = true;
                        break;
                    }
                    // İsim eşleşti ama bölüm farklı, yine de al (ilk bulduğunu)
                    if (!targetId) {
                        targetId = student.id;
                    }
                }
            }
            
            // Eğer hiç eşleşme yoksa virtual node oluştur
            if (!targetId) {
                const virtualKey = `${targetNameLower}|${targetDeptLower}`;
                if (!virtualNodes.has(virtualKey)) {
                    const virtualId = nextVirtualId++;
                    virtualNodes.set(virtualKey, {
                        id: virtualId,
                        name: targetNameOriginal,
                        class: conn.target_class_year,
                        department: conn.target_department
                    });
                    targetId = virtualId;
                } else {
                    targetId = virtualNodes.get(virtualKey).id;
                }
            }
            
            if (targetId && sourceId !== targetId) {
                edges.push({
                    from: sourceId,
                    to: targetId,
                    arrows: 'to'
                });
            }
        });

        virtualNodes.forEach((nodeData, virtualKey) => {
            nodes.push({
                id: nodeData.id,
                label: nodeData.name,
                group: nodeData.class,
                title: `${nodeData.name} (Sınıf: ${nodeData.class}, Bölüm: ${nodeData.department}) - Henüz kayıtlı değil`,
                department: nodeData.department,
                isRegistered: false,
                color: {
                    background: '#FFB6C1',
                    border: '#FF69B4',
                    highlight: {
                        background: '#FF69B4',
                        border: '#C71585'
                    }
                },
                font: { color: '#8B0000' }
            });
        });



        const nodeCount = nodes.length;
        const edgeCount = edges.length;
        const density = nodeCount > 1 ? (edgeCount / (nodeCount * (nodeCount - 1))).toFixed(4) : 0;

        const degreeMap = new Map();
        nodes.forEach(node => degreeMap.set(node.id, { in: 0, out: 0, total: 0 }));
        
        edges.forEach(edge => {
            if (degreeMap.has(edge.from)) {
                degreeMap.get(edge.from).out++;
                degreeMap.get(edge.from).total++;
            }
            if (degreeMap.has(edge.to)) {
                degreeMap.get(edge.to).in++;
                degreeMap.get(edge.to).total++;
            }
        });

        nodes.forEach(node => {
            const degree = degreeMap.get(node.id);
            node.value = degree.total; // Size by total degree
            node.degree = degree.total;
            node.inDegree = degree.in;
            node.outDegree = degree.out;
        });

        const topStudents = [...nodes]
            .sort((a, b) => b.degree - a.degree)
            .slice(0, 10);

        const classCounts = {};
        students.forEach(student => {
            classCounts[student.class_year] = (classCounts[student.class_year] || 0) + 1;
        });

        // Bölüm listesini oluştur
        const departmentCounts = {};
        students.forEach(student => {
            departmentCounts[student.department] = (departmentCounts[student.department] || 0) + 1;
        });

        // Tüm bölümleri topla (kayıtlı + virtual)
        const allDepartments = new Set();
        students.forEach(s => allDepartments.add(s.department));
        virtualNodes.forEach(node => allDepartments.add(node.department));

        res.render("admin/dashboard", {
            path: "/admin/dashboard",
            username: req.session.adminUsername || "Admin",
            networkData: {
                nodes: nodes,
                edges: edges,
                metrics: {
                    nodeCount: nodeCount,
                    edgeCount: edgeCount,
                    density: density,
                    avgDegree: nodeCount > 0 ? (edgeCount / nodeCount).toFixed(2) : 0
                },
                topStudents: topStudents,
                classCounts: classCounts,
                departmentCounts: departmentCounts,
                allDepartments: Array.from(allDepartments).sort()
            }
        });

    } catch (err) {
        console.error('Dashboard data fetch error:', err);
        res.status(500).render("admin/dashboard", {
            path: "/admin/dashboard",
            username: req.session.adminUsername || "Admin",
            networkData: {
                nodes: [],
                edges: [],
                metrics: { nodeCount: 0, edgeCount: 0, density: 0, avgDegree: 0 },
                topStudents: [],
                classCounts: {},
                departmentCounts: {},
                allDepartments: []
            },
            error: "Veri yüklenirken bir hata oluştu."
        });
    }
}