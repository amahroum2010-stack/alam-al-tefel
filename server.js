const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// الاتصال بالقاعدة
mongoose.connect(process.env.MONGO_URI).then(() => console.log("✅ متصل بالقاعدة"));

const Toy = mongoose.model('Toy', { name: String, price: Number, image: String });
const Order = mongoose.model('Order', { customerName: String, phone: String, toyName: String });

// الواجهة بستايل "شي إن" واسم "عالم الطفل"
app.get('/', async (req, res) => {
    const toys = await Toy.find();
    res.send(`
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>عالم الطفل - أحدث الألعاب</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; background: #fff; }
            /* الهيدر بستايل راقي */
            header { background: #000; color: #fff; padding: 25px; text-align: center; font-weight: bold; font-size: 30px; letter-spacing: 2px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            
            .banner { background: #ff4d4d; color: white; text-align: center; padding: 8px; font-size: 14px; font-weight: bold; }
            
            .container { padding: 30px 50px; }
            .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 25px; }
            
            /* كرت المنتج */
            .card { border: none; position: relative; transition: 0.3s; background: #fff; border-radius: 8px; overflow: hidden; }
            .card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
            .card img { width: 100%; height: 300px; object-fit: cover; border-radius: 8px; }
            
            .card-info { padding: 15px; text-align: right; }
            .toy-name { font-size: 15px; color: #444; margin-bottom: 5px; }
            .price { color: #000; font-weight: bold; font-size: 18px; }
            .discount { color: #ff4d4d; font-size: 12px; margin-right: 10px; }

            /* الأزرار والنماذج */
            .btn-black { background: #000; color: #fff; border: none; padding: 12px; width: 100%; cursor: pointer; font-weight: bold; border-radius: 4px; transition: 0.2s; }
            .btn-black:hover { background: #333; }
            
            .input-field { display: block; width: 100%; padding: 10px; margin: 8px 0; border: 1px solid #eee; border-radius: 4px; box-sizing: border-box; }
            
            .admin-section { background: #f9f9f9; padding: 25px; margin-bottom: 40px; border-radius: 12px; border: 1px dashed #ccc; }
            .order-box { background: #fff; padding: 10px; border: 1px solid #f0f0f0; margin-top: 10px; border-radius: 6px; }
        </style>
    </head>
    <body>
        <div class="banner">✨ خصومات عالم الطفل - توصيل سريع لكافة أنحاء المملكة ✨</div>
        <header>عالم الطفل - BABY WORLD</header>
        
        <div class="container">
            <div class="admin-section">
                <h3 style="margin-top:0;">إضافة لعبة جديدة للمعرض</h3>
                <form action="/add" method="POST" style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <input type="text" name="name" placeholder="اسم اللعبة" class="input-field" style="flex:1;" required>
                    <input type="number" name="price" placeholder="السعر" class="input-field" style="width:100px;" required>
                    <input type="text" name="image" placeholder="رابط الصورة (imgbb)" class="input-field" style="flex:2;" required>
                    <button type="submit" class="btn-black" style="width: auto; padding: 0 30px;">نشر</button>
                </form>
            </div>

            <div class="grid">
                ${toys.map(t => `
                    <div class="card">
                        <img src="${t.image}">
                        <div class="card-info">
                            <div class="toy-name">${t.name}</div>
                            <div class="price">د.أ ${t.price} <span class="discount">توفير 15%</span></div>
                            
                            <div class="order-box">
                                <form action="/order" method="POST" style="margin:0;">
                                    <input type="hidden" name="toyName" value="${t.name}">
                                    <input type="text" name="customerName" placeholder="الاسم الكامل" class="input-field" required>
                                    <input type="text" name="phone" placeholder="رقم الموبايل" class="input-field" required>
                                    <button class="btn-black">طلب الآن</button>
                                </form>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    </body>
    </html>
    `);
});

app.post('/add', async (req, res) => {
    await new Toy(req.body).save();
    res.redirect('/');
});

app.post('/order', async (req, res) => {
    await new Order(req.body).save();
    res.send('<center><h1 style="font-family:sans-serif; margin-top:100px;">✅ تم استلام طلبك في عالم الطفل! سنتصل بك قريباً.<br><a href="/">العودة للمتجر</a></h1></center>');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 عالم الطفل يعمل على منفذ ${PORT}`));