// Edit this file to fill in the real details. Everything on the events section reads from here.
export const couple = {
  names: '#SaMai',
  families: 'Motakatla & Bathula',
  city: 'Hyderabad',
  rsvpUrl: 'https://forms.cloud.microsoft/r/x5FUz9GJPh',
  // Wedding live stream. Paste the YouTube (or other) link between the quotes; leave empty to show "coming soon".
  liveUrl: '',
};

const ARDEN = 'Arden Lakefront, Kavvaguda, Shamshabad, Hyderabad';
const ARDEN_MAP = 'https://maps.app.goo.gl/i1Cbg7h3X9bayxFQ8';

export const events = [
  {
    id: 'sangeet',
    name: 'Sangeet',
    line: 'Music, dancing, and everyone we love on one floor.',
    image: 'art/ev_sangeet.webp',
    date: 'Tuesday, 15 December 2026',
    time: '4:00 PM',
    venue: ARDEN,
    mapUrl: ARDEN_MAP,
    dress: '',
  },
  {
    id: 'wedding',
    name: 'Wedding',
    line: 'Jeelakarra bellam at the Sumuhurtham, under the open sky.',
    image: 'art/ev_wedding.webp',
    date: 'Wednesday, 16 December 2026',
    time: 'Muhurtham 8:05 AM (Dhanur Lagnam)',
    venue: ARDEN,
    mapUrl: ARDEN_MAP,
    live: true,
    dress: '',
  },
  {
    id: 'reception',
    name: 'Reception',
    line: 'Celebrate with us over lunch in Ongole.',
    image: 'art/ev_reception.webp',
    date: 'Saturday, 19 December 2026',
    time: '11:00 AM · Lunch at 12:00 noon',
    venue: 'Sri Convention, Mangamma College Junction, Guntur Road, Ongole',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sri+Convention+Mangamma+College+Junction+Guntur+Road+Ongole',
    dress: '',
  },
];
