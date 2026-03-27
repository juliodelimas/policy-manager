const { v4: uuidv4 } = require('uuid');
const store = require('../store/policyRequestStore');

const createPolicyRequest = (req, res) => {
  const { fullName, dateOfBirth, email, phone, documentNumber, policyType, annualIncome, smoker, coverageAmount } = req.body;

  const policyRequest = {
    id: uuidv4(),
    fullName,
    dateOfBirth,
    email,
    phone,
    documentNumber,
    policyType,
    annualIncome,
    smoker,
    coverageAmount,
    status: req.policyStatus,
  };

  store.save(policyRequest);
  return res.status(201).json(policyRequest);
};

const getPolicyRequestById = (req, res) => {
  const { id } = req.params;
  const policyRequest = store.findById(id);

  if (!policyRequest) {
    return res.status(404).json({ error: 'Policy request not found' });
  }

  return res.status(200).json(policyRequest);
};

const listPolicyRequests = (req, res) => {
  const requests = store.findAll().map(({ id, fullName, policyType, status }) => ({
    id,
    fullName,
    policyType,
    status,
  }));

  return res.status(200).json(requests);
};

module.exports = { createPolicyRequest, getPolicyRequestById, listPolicyRequests };
