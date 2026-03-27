const validateEligibility = (req, res, next) => {
  const { policyType, annualIncome, coverageAmount, smoker } = req.body;
  const age = req.customerAge;
  const errors = [];

  if (!policyType || !['Life', 'Auto', 'Home'].includes(policyType)) {
    errors.push('policyType must be one of: Life, Auto, Home');
  }

  if (annualIncome === undefined || annualIncome === null || annualIncome <= 0) {
    errors.push('annualIncome must be greater than 0');
  }

  if (coverageAmount === undefined || coverageAmount === null || coverageAmount <= 10000) {
    errors.push('coverageAmount must be greater than 10000');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  if (policyType === 'Life') {
    if (age > 65) {
      return res.status(422).json({ errors: ['Life policy requests are not accepted for customers over 65 years old'] });
    }
    if (coverageAmount > annualIncome * 20) {
      return res.status(422).json({ errors: ['coverageAmount cannot be greater than 20 times annualIncome for Life policy'] });
    }
  }

  if (policyType === 'Life' && smoker === true) {
    req.policyStatus = 'PENDING_REVIEW';
  } else {
    req.policyStatus = 'APPROVED';
  }

  next();
};

module.exports = validateEligibility;
