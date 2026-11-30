const bcrypt = require('bcrypt');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Escribe la contraseña: ', async (password) => {
  const hash = await bcrypt.hash(password, 12);

  console.log('\nHash generado:\n');
  console.log(hash);

  rl.close();
});