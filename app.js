const express = require("express");
const session = require("express-session");
const app = express();
const path = require("path");
const sequelize = require("./utility/database");
const dbConfig = require("./utility/dbConfig");



const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");
const Students = require("./models/students");
const Connections = require("./models/connections");
const Admins = require("./models/admin");

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));
app.use('/uploads', express.static('public/uploads'));

// Session yapılandırması
app.use(session({
    secret: 'sna-secret-key-2025-baran-ozan',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 // 24 saat
    }
}));

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));


app.use(userRoutes);
app.use("/admin",adminRoutes);

Students.hasMany(Connections, {
    foreignKey: 'source_student_id' 
});

Connections.belongsTo(Students, {
    foreignKey: 'source_student_id' 
});

sequelize
    .authenticate()
        .then(()=>{
            console.log("veri tabanı bağlantısı sağlandı.")
        })
        .catch((error) =>{
            console.log(error);
        })

sequelize
    .sync()
    .then(async () => {
        console.log("Tüm modeller senkronize edildi (tables created/updated).");
        
        try {
            const adminCount = await Admins.count();
            
            if (adminCount === 0) {
                await Admins.create({
                    username: 'admin',
                    password: 'gizli123'
                });
                console.log("✅ Default admin kullanıcısı oluşturuldu (username: admin, password: gizli123)");
            } else {
                console.log("ℹ️  Admin kullanıcısı zaten mevcut.");
            }
        } catch (err) {
            console.error("❌ Default admin oluşturulurken hata:", err);
        }
    })
    .catch((err) => {
        console.error("Model senkronizasyonunda hata:", err);
    });



app.listen(3002, ()=>{
    console.log("listening 3002 port")
})