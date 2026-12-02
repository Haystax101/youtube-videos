
// =====================================================================================================
// SETS: TalkTalk's ops room + boardroom (OFFICE), the London street outside the tower (STREET), the police
// cyber crime unit (HQ), the County Antrim house (HOUSE), the courtroom (COURT), the teen hacker's bedroom
// (BEDROOM), the forgotten Tiscali server room (SERVER). Each set lives far apart; only the shot's set shows.
// =====================================================================================================
const OFFICE = ROOT;
const STREET = new THREE.Group(); STREET.position.set(90, 0, 0); scene.add(STREET);
const HQ = new THREE.Group(); HQ.position.set(240, 0, 0); scene.add(HQ);
const HOUSE = new THREE.Group(); HOUSE.position.set(330, 0, 0); scene.add(HOUSE);
const COURT = new THREE.Group(); COURT.position.set(420, 0, 0); scene.add(COURT);
const BEDROOM = new THREE.Group(); BEDROOM.position.set(510, 0, 0); scene.add(BEDROOM);
const SERVER = new THREE.Group(); SERVER.position.set(600, 0, 0); scene.add(SERVER);
const SETS = { office: OFFICE, street: STREET, hq: HQ, house: HOUSE, court: COURT, bedroom: BEDROOM, server: SERVER };
const SCR = {};
const MAIN_STAGE = 0;
