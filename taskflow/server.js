require('dotenv').config();
var app = require('./src/app');

var PORT = process.env.PORT || 3000;

app.listen(PORT, function () {
  console.log('----------------------------------');
  console.log('  TaskFlow API baslatildi!');
  console.log('  http://localhost:' + PORT);
  console.log('  Ortam: ' + process.env.NODE_ENV);
  console.log('  ' + new Date().toLocaleString('tr-TR'));
  console.log('----------------------------------');
});
