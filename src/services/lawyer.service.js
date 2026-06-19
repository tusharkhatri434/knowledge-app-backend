/**
 * Lawyer service — public advocate directory (search + public profile shape).
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

/** Public-facing advocate projection (both snake_case and camelCase for the client). */
const toPublicProfile = (a) => ({
  _id: a._id || a.id,
  id: a._id || a.id,
  name: a.name,
  photo_url: a.photo,
  photo: a.photo,
  advocate_type: (a.practiceAreas && a.practiceAreas[0]) || 'civil',
  practiceAreas: a.practiceAreas || [],
  practice_areas: a.practiceAreas || [],
  city: a.location,
  location: a.location,
  state: a.state || '',
  years_of_experience: a.experience,
  experience: a.experience,
  phone: a.mobile,
  mobile: a.mobile,
  email: a.email || '',
  rating: a.rating,
  registrationNumber: a.registrationNumber,
  barAssociation: a.barAssociation,
  court: a.court,
});

exports.toPublicProfile = toPublicProfile;

exports.list = async ({ state, city, practice_area, search, page = 1, limit = 20 }) => {
  let results = await repo.advocate.getAll();

  if (state) results = results.filter(a => a.state && a.state.toLowerCase().includes(state.toLowerCase()));
  if (city) results = results.filter(a => a.location && a.location.toLowerCase().includes(city.toLowerCase()));
  if (practice_area) {
    results = results.filter(a => a.practiceAreas && a.practiceAreas.some(pa => pa.toLowerCase().includes(practice_area.toLowerCase())));
  }
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(a => a.name && a.name.toLowerCase().includes(q));
  }

  const total = results.length;
  const p = Number(page);
  const l = Number(limit);
  return {
    lawyers: results.slice((p - 1) * l, p * l).map(toPublicProfile),
    total,
    page: p,
    pages: Math.ceil(total / l),
  };
};

exports.getById = async (advocateId) => {
  const advocate = await repo.advocate.findById(advocateId);
  if (!advocate) throw ApiError.notFound('Lawyer not found');
  return toPublicProfile(advocate);
};
