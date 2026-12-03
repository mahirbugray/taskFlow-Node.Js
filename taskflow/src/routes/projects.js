var express = require('express');
var { v4: uuidv4 } = require('uuid');
var { readData, writeData } = require('../utils/fileStore');
var { applyQuery } = require('../utils/queryHelpers');
var { validate } = require('../middleware/validate');

var router = express.Router();

// GET /projects — tüm projeler
router.get('/', function (req, res) {
  var projects = readData('projects');
  var sonuc = applyQuery(projects, req.query);
  res.status(200).json({ durum: 'basarili', ...sonuc });
});

// GET /projects/:id — tek proje
router.get('/:id', function (req, res) {
  var projects = readData('projects');
  var project = projects.find(function (p) { return p.id === req.params.id; });
  if (!project) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Proje bulunamadı' });
  }
  res.status(200).json({ durum: 'basarili', data: project });
});

// GET /projects/:id/tasks — projeye ait tasklar
router.get('/:id/tasks', function (req, res) {
  var projects = readData('projects');
  var project = projects.find(function (p) { return p.id === req.params.id; });

  if (!project) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Proje bulunamadı' });
  }

  var tasks = readData('tasks');
  var projeTasks = tasks.filter(function (t) { return t.projectId === req.params.id; });
  var sonuc = applyQuery(projeTasks, req.query);
  res.status(200).json({ durum: 'basarili', proje: project.name, ...sonuc });
});

// POST /projects — yeni proje oluştur
router.post('/', validate('project', false), function (req, res) {
  var projects = readData('projects');
  var simdi = new Date().toISOString();

  var yeniProje = {
    id: uuidv4(),
    name: req.body.name,
    description: req.body.description || '',
    status: req.body.status || 'active',
    tags: req.body.tags || [],
    createdAt: simdi,
    updatedAt: simdi
  };

  projects.push(yeniProje);
  writeData('projects', projects);
  res.status(201).json({ durum: 'basarili', data: yeniProje });
});

// PUT /projects/:id — tam güncelleme
router.put('/:id', validate('project', false), function (req, res) {
  var projects = readData('projects');
  var index = projects.findIndex(function (p) { return p.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Proje bulunamadı' });
  }

  projects[index] = {
    id: projects[index].id,
    name: req.body.name,
    description: req.body.description !== undefined ? req.body.description : projects[index].description,
    status: req.body.status || projects[index].status,
    tags: req.body.tags !== undefined ? req.body.tags : projects[index].tags,
    createdAt: projects[index].createdAt,
    updatedAt: new Date().toISOString()
  };

  writeData('projects', projects);
  res.status(200).json({ durum: 'basarili', data: projects[index] });
});

// PATCH /projects/:id — kısmi güncelleme
router.patch('/:id', validate('project', true), function (req, res) {
  var projects = readData('projects');
  var index = projects.findIndex(function (p) { return p.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Proje bulunamadı' });
  }

  projects[index] = Object.assign({}, projects[index], req.body, {
    id: projects[index].id,
    createdAt: projects[index].createdAt,
    updatedAt: new Date().toISOString()
  });

  writeData('projects', projects);
  res.status(200).json({ durum: 'basarili', data: projects[index] });
});

// DELETE /projects/:id — proje sil (bağlı tasklardaki projectId null olur)
router.delete('/:id', function (req, res) {
  var projects = readData('projects');
  var index = projects.findIndex(function (p) { return p.id === req.params.id; });

  if (index === -1) {
    return res.status(404).json({ durum: 'hata', mesaj: 'Proje bulunamadı' });
  }

  var silinen = projects[index];
  projects.splice(index, 1);
  writeData('projects', projects);

  // Bağlı taskların projectId'sini temizle
  var tasks = readData('tasks');
  var guncellendi = false;
  tasks.forEach(function (task) {
    if (task.projectId === silinen.id) {
      task.projectId = null;
      task.updatedAt = new Date().toISOString();
      guncellendi = true;
    }
  });
  if (guncellendi) writeData('tasks', tasks);

  res.status(204).send();
});

module.exports = router;
