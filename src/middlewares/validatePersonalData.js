const validatePersonalData = (req, res, next) => {
  const { fullName, dateOfBirth, email, phone, documentNumber } = req.body;
  const errors = [];

  if (!fullName || fullName.trim().length < 5) {
    errors.push('fullName is required and must have at least 5 characters');
  }

  if (!dateOfBirth) {
    errors.push('dateOfBirth is required');
  } else {
    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) {
      errors.push('dateOfBirth must be a valid date');
    } else {
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
      if (age < 18) {
        errors.push('Customer must be at least 18 years old');
      }
      req.customerAge = age;
    }
  }

  if (email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('email must be in valid format');
    }
  }

  if (phone !== undefined) {
    const phoneRegex = /^[0-9+\-() ]+$/;
    if (!phoneRegex.test(phone)) {
      errors.push('phone must contain only valid characters');
    }
  }

  if (!documentNumber) {
    errors.push('documentNumber is required');
  } else {
    const documentRegex = /^[A-Za-z0-9]{6,14}$/;
    if (!documentRegex.test(documentNumber)) {
      errors.push('documentNumber must be alphanumeric and between 6 and 14 characters');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

module.exports = validatePersonalData;
