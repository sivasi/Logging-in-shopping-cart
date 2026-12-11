const userAuth = (req, res, next) => {
    req.user = {
        id: 'U101',
        name: 'Aditya Kumar',
        email: 'adityasivasi@gmail.com',
    }

    next();
};

module.exports = {userAuth};