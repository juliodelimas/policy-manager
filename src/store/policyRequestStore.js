const store = [];

const save = (request) => {
  store.push(request);
  return request;
};

const findById = (id) => store.find((r) => r.id === id) || null;

const findAll = () => [...store];

const clear = () => store.splice(0, store.length);

module.exports = { save, findById, findAll, clear };
