const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const authRoutes = require('./routes/auth')
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/booking');


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/booking', bookingRoutes);



mongoose.connect(process.env.MONGODB_URI,)
.then(() => {
    console.log('connect to mongoDB');
})
.catch((error) => {
    console.error('Error occure to MongoDB:', error);

});


const PORT = process.env.PORT || 5000;
app.listen(PORT,() =>{
    console.log(`server is running on port ${PORT}`);

});