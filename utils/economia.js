const fs = require('fs');

const FILE = './economia.json';

let data = fs.existsSync(FILE)
  ? JSON.parse(fs.readFileSync(FILE))
  : {};

function save() {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

function getUser(id) {
  if (!data[id]) {
    data[id] = {
      efectivo: 0,
      banco: 0,
      ilegal: 0,
      sueldo: {
        monto: 0,
        intervalo: 0,
        ultimoCobro: 0
      }
    };
  }
  return data[id];
}

module.exports = {

  get(id) {
    return getUser(id);
  },

  addCash(id, amount) {
    const u = getUser(id);
    u.efectivo += amount;
    save();
  },

  removeCash(id, amount) {
    const u = getUser(id);
    u.efectivo -= amount;
    if (u.efectivo < 0) u.efectivo = 0;
    save();
  },

  deposit(id, amount) {
    const u = getUser(id);
    if (u.efectivo < amount) return false;
    u.efectivo -= amount;
    u.banco += amount;
    save();
    return true;
  },

  withdraw(id, amount) {
    const u = getUser(id);
    if (u.banco < amount) return false;
    u.banco -= amount;
    u.efectivo += amount;
    save();
    return true;
  },

  transfer(from, to, amount) {
    const u1 = getUser(from);
    if (u1.banco < amount) return false;

    u1.banco -= amount;
    getUser(to).banco += amount;
    save();
    return true;
  },

  setSalary(id, monto, intervalo) {
    const u = getUser(id);
    u.sueldo = {
      monto,
      intervalo,
      ultimoCobro: 0
    };
    save();
  },

  canClaim(id) {
    const u = getUser(id);
    if (!u.sueldo.monto) return false;

    const now = Date.now();
    return now - u.sueldo.ultimoCobro >= u.sueldo.intervalo;
  },

  claimSalary(id) {
    const u = getUser(id);

    if (!this.canClaim(id)) return false;

    u.banco += u.sueldo.monto;
    u.sueldo.ultimoCobro = Date.now();
    save();

    return u.sueldo.monto;
  }
};