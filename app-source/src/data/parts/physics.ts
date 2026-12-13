import { P } from '../helper';
const Y = 'physics' as const;
/** Concept vocabulary for the driving-physics module (no single mesh – shown in the physics panel). */
export const physics = [
  P('torque', 'Torque', 'Drehmoment', '/tɔːk/', Y, {
    a1: 'Torque is the turning force of the engine.',
    b2: 'Torque is the rotational equivalent of force (T = F · r), measured in newton metres; the engine’s torque, multiplied by the gear ratios, produces the traction force at the wheels.',
    de: 'Das Drehmoment ist die „Drehkraft“ (T = F · r) in Newtonmetern; über die Übersetzungen wird daraus die Zugkraft am Rad.',
    fn: 'Turning force that accelerates the car.', ex: [['This engine produces 210 Nm of torque.', 'Dieser Motor erzeugt 210 Nm Drehmoment.'], ['Torque is highest at 3,500 rpm.', 'Das Drehmoment ist bei 3.500 1/min am höchsten.']],
    rel: ['crankshaft', 'gear-ratio', 'traction-force'], kw: ['turn', 'force', 'rotat', 'newton'] }),
  P('power', 'Power', 'Leistung', '/ˈpaʊə/', Y, {
    a1: 'Power tells you how fast the engine can do work.',
    b2: 'Power is the rate of doing work: P = T · ω (torque times angular speed), given in kilowatts; maximum power usually occurs at higher engine speed than maximum torque.',
    de: 'Leistung ist Arbeit pro Zeit: P = M · ω, angegeben in Kilowatt; die Höchstleistung liegt meist bei höherer Drehzahl als das maximale Drehmoment.',
    fn: 'Work per second (kW).', ex: [['The car has 110 kW of power.', 'Das Auto hat 110 kW Leistung.'], ['Power is torque times engine speed.', 'Leistung ist Drehmoment mal Drehzahl.']],
    rel: ['torque', 'engine-speed'], kw: ['work', 'fast', 'kilowatt', 'speed'] }),
  P('engine-speed', 'Engine speed', 'Motordrehzahl', '/ˈen.dʒɪn ˌspiːd/', Y, { alt: 'rpm (revolutions per minute)',
    a1: 'Engine speed is how fast the crankshaft turns.',
    b2: 'Engine speed is the rotational speed of the crankshaft in revolutions per minute (rpm); it is shown on the rev counter and limited by the rev limiter at the redline.',
    de: 'Die Motordrehzahl ist die Umdrehungszahl der Kurbelwelle pro Minute; sie wird am Drehzahlmesser angezeigt und vom Begrenzer abgeregelt.',
    fn: 'Crankshaft revolutions per minute.', ex: [['Shift up at 6,000 rpm.', 'Schalte bei 6.000 1/min hoch.'], ['The engine idles at 800 rpm.', 'Der Motor läuft im Leerlauf mit 800 1/min.']],
    rel: ['crankshaft', 'gear-ratio'], kw: ['crankshaft', 'turn', 'rpm', 'minute'] }),
  P('gear-ratio', 'Gear ratio', 'Übersetzung', '/ˈɡɪə ˌreɪ.ʃi.əʊ/', Y, {
    a1: 'The gear ratio shows how many times the engine turns for one turn of the wheel shaft.',
    b2: 'The gear ratio i = n_in / n_out; a low gear (high ratio) multiplies torque for strong acceleration, a high gear (low ratio) allows high speed at low engine speed. Total ratio = gear ratio × final drive.',
    de: 'Die Übersetzung i = n_ein / n_aus; ein kleiner Gang vervielfacht das Drehmoment, ein großer Gang erlaubt hohe Geschwindigkeit bei niedriger Drehzahl.',
    fn: 'Trades engine speed for torque.', ex: [['First gear has a ratio of 3.6 to 1.', 'Der erste Gang hat eine Übersetzung von 3,6 zu 1.'], ['The final drive ratio is 3.7.', 'Die Achsübersetzung beträgt 3,7.']],
    rel: ['transmission', 'differential', 'torque'], kw: ['ratio', 'gear', 'torque', 'speed', 'multipl'] }),
  P('traction-force', 'Traction force', 'Zugkraft', '/ˈtræk.ʃən ˌfɔːs/', Y, { alt: 'Tractive force',
    a1: 'The traction force pushes the car forward.',
    b2: 'Traction force F = T · i · η / r is the driving force at the tyre contact patch; it is limited by tyre grip (μ · normal load) – above that limit the wheels spin.',
    de: 'Die Zugkraft F = M · i · η / r ist die Antriebskraft am Reifen; sie ist durch die Haftreibung begrenzt – darüber drehen die Räder durch.',
    fn: 'Driving force at the tyres.', ex: [['The traction force is highest in first gear.', 'Die Zugkraft ist im ersten Gang am größten.'], ['Too much traction force makes the wheels spin.', 'Zu viel Zugkraft lässt die Räder durchdrehen.']],
    rel: ['torque', 'gear-ratio', 'tire'], kw: ['force', 'push', 'forward', 'wheel', 'grip'] }),
  P('aerodynamic-drag', 'Aerodynamic drag', 'Luftwiderstand', '/ˌeə.rəʊ.daɪˈnæm.ɪk ˈdræɡ/', Y, {
    a1: 'Air pushes against the car. This is aerodynamic drag.',
    b2: 'Aerodynamic drag F = ½ · ρ · c_w · A · v² grows with the square of speed, so it dominates the driving resistance at motorway speeds.',
    de: 'Der Luftwiderstand F = ½ · ρ · c_w · A · v² wächst mit dem Quadrat der Geschwindigkeit und dominiert bei hohen Geschwindigkeiten.',
    fn: 'Resistance of the air; grows with v².', ex: [['At 200 km/h drag is four times higher than at 100 km/h.', 'Bei 200 km/h ist der Luftwiderstand viermal so hoch wie bei 100 km/h.'], ['A low drag coefficient saves fuel.', 'Ein niedriger c_w-Wert spart Kraftstoff.']],
    rel: ['rolling-resistance', 'power'], kw: ['air', 'speed', 'square', 'resist'] }),
  P('rolling-resistance', 'Rolling resistance', 'Rollwiderstand', '/ˈrəʊ.lɪŋ rɪˈzɪs.təns/', Y, {
    a1: 'The tyres need force to roll. This is rolling resistance.',
    b2: 'Rolling resistance F = c_r · m · g comes mainly from the deformation of the tyre; it is almost independent of speed and depends on tyre pressure.',
    de: 'Der Rollwiderstand F = c_r · m · g entsteht vor allem durch die Verformung des Reifens; er ist fast geschwindigkeitsunabhängig.',
    fn: 'Resistance from tyre deformation.', ex: [['Low tyre pressure increases rolling resistance.', 'Niedriger Reifendruck erhöht den Rollwiderstand.'], ['Rolling resistance is about 165 N for this car.', 'Der Rollwiderstand beträgt bei diesem Auto etwa 165 N.']],
    rel: ['tire', 'aerodynamic-drag'], kw: ['tyre', 'tire', 'roll', 'deform', 'pressure'] }),
  P('acceleration', 'Acceleration', 'Beschleunigung', '/əkˌsel.əˈreɪ.ʃən/', Y, {
    a1: 'Acceleration is how quickly the car gets faster.',
    b2: 'Acceleration a = ΣF / m (Newton’s second law), in m/s²; the effective mass includes the rotating parts, so acceleration is lower in low gears than force alone suggests.',
    de: 'Beschleunigung a = ΣF / m (2. Newtonsches Gesetz) in m/s²; die rotierenden Massen erhöhen die wirksame Masse.',
    fn: 'Change of speed per second.', ex: [['The car accelerates from 0 to 100 km/h in 9 seconds.', 'Das Auto beschleunigt in 9 Sekunden von 0 auf 100 km/h.'], ['Braking is negative acceleration.', 'Bremsen ist negative Beschleunigung.']],
    rel: ['traction-force', 'braking-distance'], kw: ['speed', 'faster', 'force', 'mass'] }),
  P('braking-distance', 'Braking distance', 'Bremsweg', '/ˈbreɪ.kɪŋ ˌdɪs.təns/', Y, {
    a1: 'The braking distance is how far the car travels while it brakes.',
    b2: 'The braking distance s = v² / (2a) grows with the square of speed; at 100 km/h and 10 m/s² deceleration it is about 39 m (plus the reaction distance).',
    de: 'Der Bremsweg s = v² / (2a) wächst mit dem Quadrat der Geschwindigkeit; bei 100 km/h und 10 m/s² sind es etwa 39 m (plus Reaktionsweg).',
    fn: 'Distance until the car stops.', ex: [['The braking distance doubles? No – it quadruples at double speed.', 'Verdoppelt sich der Bremsweg? Nein – er vervierfacht sich bei doppelter Geschwindigkeit.'], ['Wet roads increase the braking distance.', 'Nasse Straßen verlängern den Bremsweg.']],
    rel: ['brake-disc', 'acceleration', 'kinetic-energy'], kw: ['distance', 'stop', 'brake', 'speed'] }),
  P('kinetic-energy', 'Kinetic energy', 'Kinetische Energie', '/kɪˈnet.ɪk ˈen.ə.dʒi/', Y, {
    a1: 'A moving car has energy. The brakes change it into heat.',
    b2: 'Kinetic energy E = ½ · m · v²; when braking, the brakes convert it into heat (or, in electric cars, partly back into electrical energy by regenerative braking).',
    de: 'Kinetische Energie E = ½ · m · v²; beim Bremsen wird sie in Wärme umgewandelt (bei E-Autos teilweise zurückgewonnen).',
    fn: 'Energy of motion.', ex: [['At 100 km/h the car has about 540 kJ of kinetic energy.', 'Bei 100 km/h hat das Auto etwa 540 kJ kinetische Energie.'], ['The brakes turn kinetic energy into heat.', 'Die Bremsen wandeln Bewegungsenergie in Wärme um.']],
    rel: ['braking-distance', 'brake-disc'], kw: ['energy', 'heat', 'mov', 'speed'] }),
];
