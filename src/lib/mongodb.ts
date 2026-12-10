require('dotenv').config();
import mongoose from 'mongoose'
export const connectDB = async () => {
    try{
        const uri = process.env.MONGO_URI;
        const jwt_ur = process.env.jWT_SECRET;
        if (!uri) {
            throw new Error('MONGO_URI is not set. Add it to the project root .env.local file.');
        }
        await mongoose.connect(uri);
    }catch(error){
        console.error('Error connecting to MongoDB:', error)
    }
}
