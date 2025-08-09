import { readFile, writeFile } from 'fs/promises';
import express from 'express';
const content = await readFile('./user.json', 'utf-8');
const data = JSON.parse(content); 
let characters = data.characters;

const app = express();
app.use(express.json()); 

// ROUTE TEST
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// GET /characters ==> Retourner tous les personnages
app.get('/characters', (req, res) => {
  res.json(characters);
});

// GET /characters/:id ==> Retourner un personnage par ID
app.get('/characters/:id', (req, res) => {
  const characterId = parseInt(req.params.id);
  const character = characters.find(c => c.id === characterId);
  if (character) {
    res.json(character);
  } else {
    res.status(404).send('Character not found');
  }
});

// POST /characters ==> Créer un nouveau personnage
app.post('/characters', async (req, res) => {
  const newCharacter = req.body;
  const newId = characters.length > 0 ? Math.max(...characters.map(c => c.id)) + 1 : 1;
  newCharacter.id = newId;

  characters.push(newCharacter);
  await saveData();

  res.status(201).json(newCharacter);
});

// PUT /characters/:id ==> Mettre à jour un personnage
app.put('/characters/:id', async (req, res) => {
  const characterId = parseInt(req.params.id);
  const index = characters.findIndex(c => c.id === characterId);

  if (index !== -1) {
    characters[index] = { ...characters[index], ...req.body, id: characterId };
    await saveData();
    res.json(characters[index]);
  } else {
    res.status(404).send('Character not found');
  }
});

// DELETE /characters/:id ==> Supprimer un personnage
app.delete('/characters/:id', async (req, res) => {
  const characterId = parseInt(req.params.id);
  const index = characters.findIndex(c => c.id === characterId);

  if (index !== -1) {
    const deleted = characters.splice(index, 1);
    await saveData();
    res.json(deleted[0]);
  } else {
    res.status(404).send('Character not found');
  }
});

async function saveData() {
  await writeFile('./user.json', JSON.stringify({ characters }, null, 2));
}

// Lancement du serveur
app.listen(8080, () => {
  console.log('Serveur démarré : http://localhost:8080');
});
