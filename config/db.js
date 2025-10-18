const mongoose = require('mongoose')

class DbConnection{
    async connection(){
        try {
            await mongoose.connect(process.env.MONGO_URL)
        } catch (error) {
            console.log(`error at database due to ${error.message}`);
            
        }
    }
}
module.exports = new DbConnection()