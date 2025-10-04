// require('dotenv').config()
// module.exports = {    
//         username: 'admin',
//         password:  'admin',
//         database:  ,
//         host:  process.env.DB_HOST,
//         port:  process.env.DB_PORT,
//         dialect:  process.env.DB_DLCT,
//         logging: true
// };

module.exports = {    
        dialect: 'sqlite',
        storage: './db/mktplace.sqlite'
};

