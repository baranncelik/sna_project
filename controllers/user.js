const Students = require("../models/students");
const Connections = require("../models/connections");
const { Op, where, fn, col } = require("sequelize");


exports.getIndex = (req,res,next) =>{
    res.render("user/index",{
        path : "/"
    })
};

exports.postIndex = async(req,res,next) =>{

    const {student_data, connections_data} = req.body; 

    try {
        
        if (!student_data || !student_data.name || !student_data.surname || !student_data.class_year || !student_data.department) {
            return res.status(400).json({ message: "Eksik öğrenci profil bilgisi." });
        }
        
        const class_year_string = student_data.class_year;
        const lowerName = student_data.name.toLowerCase();
        const lowerSurname = student_data.surname.toLowerCase();
        const lowerDepartment = student_data.department.toLowerCase();

        const [student, created] = await Students.findOrCreate({
            where: {
                [Op.and]: [
                    where(fn('LOWER', col('name')), lowerName),
                    where(fn('LOWER', col('surname')), lowerSurname),
                    where(fn('LOWER', col('department')), lowerDepartment),
                ],
                class_year: class_year_string 
            },
            defaults: {
                name: student_data.name,
                surname: student_data.surname,
                class_year: class_year_string,
                department: lowerDepartment
            }
        });

        const studentId = student.id;

        // dizi kontrolü , dizinin boş küme olmaması için sayı kontrolü
        if(Array.isArray(connections_data) && connections_data.length > 0){
            
            const createPromises = connections_data.map(conn =>{
                const target_name_text = conn.target_name_text || "";
                const target_class_year = conn.target_class_year || "";
                const target_department = (conn.target_department || "").toLowerCase();

                if(!target_name_text || !target_class_year || !target_department) return null; 

                return Connections.create({
                    target_name_text : target_name_text,
                    target_class_year : target_class_year,
                    target_department : target_department,
                    source_student_id : studentId, 
                });

            }).filter(Boolean) 
            await Promise.all(createPromises); 
        };
        
        return res.status(201).json({ message: 'Veri başarıyla kaydedildi.' });

    }catch (err) {
        console.error('postIndex hata:', err);

        return res.status(500).json({ message: 'Veritabanı kaydı sırasında sunucu hatası.' });
    }
};