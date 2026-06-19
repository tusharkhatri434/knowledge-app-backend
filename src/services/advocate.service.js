/**
 * Advocate service — profile create/update for advocates.
 * Maps the client's snake_case fields onto the stored advocate schema.
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

exports.getProfile = async (advocateId) => {
  const advocate = await repo.advocate.findById(advocateId);
  if (!advocate) throw ApiError.notFound('Advocate profile not found');
  return advocate;
};

exports.createProfile = async (user, body) => {
  const { name, practice_areas, bar_enrolment_number, city, state, years_of_experience, phone, email, court, registrationNumber, copNumber, barAssociation } = body;
  if (!name) throw ApiError.badRequest('name is required');

  const mobile = phone || user.mobile;
  const existing = await repo.advocate.findByMobile(mobile);

  if (existing) {
    const existingId = existing._id || existing.id;
    const updated = await repo.advocate.update(existingId, {
      ...(name && { name }),
      ...(practice_areas && { practiceAreas: practice_areas }),
      ...(bar_enrolment_number && { registrationNumber: bar_enrolment_number }),
      ...(registrationNumber && { registrationNumber }),
      ...(court && { court }),
      ...(city && { location: city }),
      ...(state && { state }),
      ...(years_of_experience !== undefined && { experience: years_of_experience }),
      ...(email && { email }),
      ...(copNumber && { copNumber }),
      ...(barAssociation && { barAssociation }),
    });
    await repo.user.upsert(mobile, { name, profileId: existingId, isRegistered: true, role: 'Advocate' });
    return updated;
  }

  const newAdvocate = await repo.advocate.create({
    name,
    mobile,
    practiceAreas: practice_areas || [],
    registrationNumber: bar_enrolment_number || registrationNumber || '',
    court: court || '',
    location: city || '',
    state: state || '',
    experience: years_of_experience || 1,
    email: email || '',
    barAssociation: barAssociation || '',
    copNumber: copNumber || '',
    photo: '',
    rating: 5.0,
    isApproved: false,
    createdAt: new Date().toISOString(),
  });

  const newId = newAdvocate._id || newAdvocate.id;
  await repo.user.upsert(mobile, { name, profileId: newId, isRegistered: true, role: 'Advocate' });
  return newAdvocate;
};

exports.updateProfile = async (user, body) => {
  const { name, city, state, years_of_experience, practice_areas, email, court, bar_enrolment_number, registrationNumber, copNumber, barAssociation } = body;

  const updates = {
    ...(name && { name }),
    ...(city && { location: city }),
    ...(state && { state }),
    ...(years_of_experience !== undefined && { experience: years_of_experience }),
    ...(practice_areas && { practiceAreas: practice_areas }),
    ...(email && { email }),
    ...(court && { court }),
    ...(bar_enrolment_number && { registrationNumber: bar_enrolment_number }),
    ...(registrationNumber && { registrationNumber }),
    ...(copNumber && { copNumber }),
    ...(barAssociation && { barAssociation }),
  };

  const updated = await repo.advocate.update(user.profileId, updates);
  if (!updated) throw ApiError.notFound('Advocate profile not found');

  if (name) await repo.user.upsert(user.mobile, { name });
  return updated;
};
