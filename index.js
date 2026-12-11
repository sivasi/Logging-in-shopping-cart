const express = require('express');
const apiRoutes = require('./routes/index.js');
const {userAuth} = require('./middlewares/userAuth.js');
const requestLogger = require('./middlewares/requestLogger.js');
const errorMiddleware = require('./middlewares/errorMiddleware.js');

const app = express();

app.use(express.json());// json body parser
app.use(userAuth);
app.use(requestLogger);

app.use('/api', apiRoutes);

app.use(errorMiddleware);

app.listen(4000, () => {
    console.log('start listening on port 4000');
});

