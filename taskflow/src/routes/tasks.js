var express = require('express');
var { v4: uuidv4 } = require('uuid');
var { readData, writeData } = require('../utils/fileStore');
var { applyQuery } = require('../utils/queryHelpers');
var { validate } = require('../middleware/validate');

var router = express.Router();

// GET /tasks — tüm tasklar (arama, filtre, sıralama, sayfalama)
router.get('/', function (req, res) {
  var tasks = readData('tasks');
  var sonuc = applyQuery(tasks, req.query);
  res.status(200).json({ durum: 'basarili', ...sonuc });
});

// GET /tasks/stats — istatistikler
router.get('/stats', function (req, res) {
  var tasks = readData('tasks');
  var stats = {
    toplam: tasks.length,
    todo: tasks.filter(function (t) { return t.status === 'todo'; }).length,
    devamEden: tasks.filter(function (t) { return t.status === 'in-progress'; }).length,
    tamamlanan: tasks.filter(function (t) { return t.status === 'done'; }).length,
    dusuk: tasks.filter(function (t) { return t.priority === 'low'; }).length,
    orta: tasks.filter(function (t) { return t.priority === 'medium'; }).length,
    yuksek: tasks.filter(function (t) { return t.priority === 'high'; }).length
  };
  res.status(200).json({ durum: 'basarili', data: stats });
});

// GET /tasks/:id — tek task
router.get('/:id', function (req, res) {
  var tasks = readData('tasks');
  var task = tasks.find(function (t) { return t.id === req.params.id; });
  if (!task) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Task bulunamadı' });
  }
  res.status(200).json({ durum: 'basarili', data: task });
});

// POST /tasks — yeni task oluştur
router.post('/', validate('task', false), function (req, res) {
  var tasks = readData('tasks');
  var simdi = new Date().toISOString();

  var yeniTask = {
    id: uuidv4(),
    title: req.body.title,
    description: req.body.description || '',
    status: req.body.status || 'todo',
    priority: req.body.priority || 'medium',
    tags: req.body.tags || [],
    projectId: req.body.projectId || null,
    dueDate: req.body.dueDate || null,
    createdAt: simdi,
    updatedAt: simdi
  };

  tasks.push(yeniTask);
  writeData('tasks', tasks);
  res.status(201).json({ durum: 'basarili', data: yeniTask });
});

// PUT /tasks/:id — tam güncelleme
router.put('/:id', validate('task', false), function (req, res) {
  var tasks = readData('tasks');
  var index = tasks.findIndex(function (t) { return t.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Task bulunamadı' });
  }

  tasks[index] = {
    id: tasks[index].id,
    title: req.body.title,
    description: req.body.description !== undefined ? req.body.description : tasks[index].description,
    status: req.body.status || tasks[index].status,
    priority: req.body.priority || tasks[index].priority,
    tags: req.body.tags !== undefined ? req.body.tags : tasks[index].tags,
    projectId: req.body.projectId !== undefined ? req.body.projectId : tasks[index].projectId,
    dueDate: req.body.dueDate !== undefined ? req.body.dueDate : tasks[index].dueDate,
    createdAt: tasks[index].createdAt,
    updatedAt: new Date().toISOString()
  };

  writeData('tasks', tasks);
  res.status(200).json({ durum: 'basarili', data: tasks[index] });
});

// PATCH /tasks/:id — kısmi güncelleme
router.patch('/:id', validate('task', true), function (req, res) {
  var tasks = readData('tasks');
  var index = tasks.findIndex(function (t) { return t.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Task bulunamadı' });
  }

  tasks[index] = Object.assign({}, tasks[index], req.body, {
    id: tasks[index].id,
    createdAt: tasks[index].createdAt,
    updatedAt: new Date().toISOString()
  });

  writeData('tasks', tasks);
  res.status(200).json({ durum: 'basarili', data: tasks[index] });
});

// DELETE /tasks/:id — task sil
router.delete('/:id', function (req, res) {
  var tasks = readData('tasks');
  var index = tasks.findIndex(function (t) { return t.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Task bulunamadı' });
  }

  tasks.splice(index, 1);
  writeData('tasks', tasks);
  res.status(204).send();
});

module.exports = router;
