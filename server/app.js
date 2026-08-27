const express = require('express');
const fs = require('fs');
const app = express();

app.use((req, res, next) => {
const agent = req.headers['user-agent'].replace(/,/g, ''); // Remove commas from user-agent string
const time = new Date().toISOString();
const method = req.method;
const resource = req.url;
const version = `HTTP/${req.httpVersion}`;
const status = res.statusCode;

const logEntry = `${agent},${time},${method},${resource},${version},${status}\n`;

console.log(logEntry);

fs.appendFile("log.csv", logEntry, (err) => {
    if (err) {
        console.error('Error writing to log file:', err);
    }
    next();
});
});

app.get('/', (req, res) => {
// write your code to respond "ok" here
res.send('ok');
});

app.get('/logs', (req, res) => {
// write your code to return a json object containing the log data here
fs.readFile('log.csv', 'utf8', (err, data) => {
    if (err) {
        res.status(500).send("Internal Server Error");
    return;
}
const lines = data
.split('\n')
.slice(1)
.filter((line) => line.trim() !== ""); // Remove empty lines

const logObjects = lines.map((line) => {
    const parts = line.split(",");
    return { 
        Agent: parts[0],
        Time: parts[1],
        Method: parts[2],
        Resource: parts[3],
        Version: parts[4],
        Status: parts[5]
    };
});
res.json(logObjects);
});
});

module.exports = app;
