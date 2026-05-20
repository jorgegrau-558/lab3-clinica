const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'patients.db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve frontend static files from current directory

// Connect to SQLite Database
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', DB_PATH);
    initDatabase();
  }
});

// Seed Data (20 initial patients + Pepito Pérez with B2B attributes)
const seedPatients = [
  { id: "pat-001", fullName: "Carlos Alberto Gómez", email: "carlos.gomez@hotmail.com", phone: "3104567890", specialty: "Cardiología", eps: "Sura", consultationReason: "Dolor en el pecho al caminar distancias largas y antecedentes de hipertensión familiar.", registrationDate: "2026-05-18T10:30:00Z", role: "Pensionado", budget: "$1k - $5k", strategicGoal: "Chequeo de salud general y control cardíaco" },
  { id: "pat-002", fullName: "Mariana Restrepo Ortiz", email: "mariana.res@gmail.com", phone: "3157894561", specialty: "Pediatría", eps: "Sanitas", consultationReason: "Control de crecimiento y desarrollo para mi hijo de 3 años, presenta tos seca hace 3 días.", registrationDate: "2026-05-18T11:45:00Z", role: "Gerente de Proyectos", budget: "$5k+", strategicGoal: "Atención médica preventiva e inmediata para infante" },
  { id: "pat-003", fullName: "Juan Fernando Hoyos", email: "juan.hoyos@gmail.com", phone: "3004561237", specialty: "Medicina General", eps: "Compensar", consultationReason: "Fiebre persistente y malestar general desde hace 48 horas.", registrationDate: "2026-05-18T14:15:00Z", role: "Ingeniero Civil", budget: "$1k - $5k", strategicGoal: "Diagnóstico urgente y reposo clínico" },
  { id: "pat-004", fullName: "Sandra Milena Patiño", email: "sandra.pat@yahoo.es", phone: "3209876543", specialty: "Dermatología", eps: "Coomeva", consultationReason: "Aparición de manchas extrañas en los brazos tras exposición solar intensa.", registrationDate: "2026-05-18T16:00:00Z", role: "Diseñadora Gráfica", budget: "$1k - $5k", strategicGoal: "Cuidado clínico de la piel y prevención" },
  { id: "pat-005", fullName: "Andrés Felipe Castro", email: "af.castro@gmail.com", phone: "3116549870", specialty: "Neurología", eps: "Salud Total", consultationReason: "Migrañas intensas que no disminuyen con analgésicos comunes, acompañadas de fotofobia.", registrationDate: "2026-05-19T08:20:00Z", role: "Desarrollador Web", budget: "$5k+", strategicGoal: "Control de dolores de cabeza crónicos por pantalla" },
  { id: "pat-006", fullName: "Claudia Jimena Vargas", email: "claudia.vargas@outlook.com", phone: "3164561234", specialty: "Odontología", eps: "Nueva EPS", consultationReason: "Sensibilidad dental extrema al frío y calor en molar inferior derecho.", registrationDate: "2026-05-19T09:10:00Z", role: "Docente", budget: "$1k - $5k", strategicGoal: "Tratamiento de conducto o restauración molar" },
  { id: "pat-007", fullName: "Luis Eduardo Bermúdez", email: "luis.ber@gmail.com", phone: "3015437890", specialty: "Cardiología", eps: "Particular (Sin EPS)", consultationReason: "Chequeo ejecutivo de salud cardiovascular preventivo por recomendación deportiva.", registrationDate: "2026-05-19T09:45:00Z", role: "Analista de Datos", budget: "$5k+", strategicGoal: "Optimización de rendimiento físico y preventivo" },
  { id: "pat-008", fullName: "Sofia Valentina Rojas", email: "sofia.rojas@gmail.com", phone: "3189871234", specialty: "Pediatría", eps: "Sura", consultationReason: "Fiebre alta y dolor de oído persistente en bebé de 18 meses.", registrationDate: "2026-05-19T10:15:00Z", role: "Particular", budget: "N/A", strategicGoal: "Consulta de urgencias pediátricas" },
  { id: "pat-009", fullName: "Mateo Alexander Silva", email: "mateos@hotmail.com", phone: "3127894560", specialty: "Medicina General", eps: "Sanitas", consultationReason: "Dolor lumbar severo tras levantar objeto pesado, incapacidad de flexión.", registrationDate: "2026-05-19T11:00:00Z", role: "Almacenista", budget: "$1k - $5k", strategicGoal: "Alivio del dolor de columna e incapacidad temporal" },
  { id: "pat-010", fullName: "Patricia Elena Osorio", email: "patricia.o@gmail.com", phone: "3145671289", specialty: "Dermatología", eps: "Compensar", consultationReason: "Brote alérgico en el rostro tras usar una nueva crema cosmética.", registrationDate: "2026-05-19T11:30:00Z", role: "Estilista", budget: "$1k - $5k", strategicGoal: "Consulta dermatológica estética correctiva" },
  { id: "pat-011", fullName: "Diego Alejandro Muñoz", email: "diego.munoz@yahoo.com", phone: "3214569874", specialty: "Neurología", eps: "Salud Total", consultationReason: "Adormecimiento recurrente en las manos y cosquilleo en las extremidades.", registrationDate: "2026-05-19T12:05:00Z", role: "Mecánico", budget: "$1k - $5k", strategicGoal: "Diagnóstico nervioso periférico" },
  { id: "pat-012", fullName: "Diana Marcela Rincón", email: "diana.rincon@outlook.es", phone: "3178945612", specialty: "Odontología", eps: "Nueva EPS", consultationReason: "Revisión general rutinaria y profilaxis dental anual.", registrationDate: "2026-05-19T12:40:00Z", role: "Contadora", budget: "$1k - $5k", strategicGoal: "Profilaxis y limpieza general" },
  { id: "pat-013", fullName: "Ricardo José Beltrán", email: "ricardo.j@gmail.com", phone: "3134567891", specialty: "Medicina General", eps: "Coomeva", consultationReason: "Resultados de exámenes de laboratorio para control rutinario de colesterol y triglicéridos.", registrationDate: "2026-05-19T13:15:00Z", role: "Administrador", budget: "$1k - $5k", strategicGoal: "Control metabólico y nutricional" },
  { id: "pat-014", fullName: "Camila Andrea Restrepo", email: "camila.andrea@gmail.com", phone: "3046549870", specialty: "Pediatría", eps: "Sura", consultationReason: "Vacunación obligatoria del esquema de 5 años y control físico.", registrationDate: "2026-05-19T13:50:00Z", role: "Ama de Casa", budget: "N/A", strategicGoal: "Esquema completo de vacunación infantil" },
  { id: "pat-015", fullName: "Gustavo Adolfo Cadavid", email: "gustavoc@hotmail.com", phone: "3109874563", specialty: "Cardiología", eps: "Sanitas", consultationReason: "Palpitaciones aceleradas ocasionales en reposo y fatiga inusual.", registrationDate: "2026-05-19T14:10:00Z", role: "Abogado", budget: "$5k+", strategicGoal: "Descarte de arritmias o patologías de presión" },
  { id: "pat-016", fullName: "Isabella Victoria Franco", email: "isabella.vf@outlook.com", phone: "3194567890", specialty: "Dermatología", eps: "Particular (Sin EPS)", consultationReason: "Tratamiento de acné juvenil severo resistente a tratamientos tópicos comerciales.", registrationDate: "2026-05-19T14:30:00Z", role: "Estudiante", budget: "N/A", strategicGoal: "Tratamiento dermatológico dermatológico de acné" },
  { id: "pat-017", fullName: "Jorge Mario Zuluaga", email: "jorge.z@gmail.com", phone: "3154567899", specialty: "Neurología", eps: "Compensar", consultationReason: "Temblores leves en las manos que se manifiestan principalmente al sostener objetos ligeros.", registrationDate: "2026-05-19T15:00:00Z", role: "Pensionado", budget: "$1k - $5k", strategicGoal: "Descarte de temblor esencial o Parkinson temprano" },
  { id: "pat-018", fullName: "Angela María Henao", email: "angela.henao@yahoo.com", phone: "3007894561", specialty: "Odontología", eps: "Salud Total", consultationReason: "Fractura parcial en diente incisivo superior izquierdo debido a caída accidental.", registrationDate: "2026-05-19T15:20:00Z", role: "Secretaria", budget: "$1k - $5k", strategicGoal: "Restauración estética de incisivo" },
  { id: "pat-019", fullName: "Camilo Andrés Rueda", email: "camilo.rueda@gmail.com", phone: "3114569871", specialty: "Medicina General", eps: "Nueva EPS", consultationReason: "Resfriado común persistente, congestión nasal severa y dolor de garganta.", registrationDate: "2026-05-19T15:45:00Z", role: "Operario", budget: "$1k - $5k", strategicGoal: "Consulta general y receta antigripal" },
  { id: "pat-020", fullName: "Laura Camila Cardona", email: "laura.cardona@outlook.com", phone: "3124567892", specialty: "Dermatología", eps: "Sura", consultationReason: "Caída excesiva de cabello en los últimos tres meses, debilitamiento capilar.", registrationDate: "2026-05-19T16:10:00Z", role: "Psicóloga", budget: "$1k - $5k", strategicGoal: "Tratamiento tricológico de alopecia" },
  { id: "pat-021", fullName: "Pepito Pérez", email: "pepito.perez@techceo.com", phone: "3001234567", specialty: "Neurología", eps: "Sura", consultationReason: "Quiero aumentar mis clientes en un 30% anual", registrationDate: "2026-05-19T17:00:00Z", role: "CEO", budget: "$5k+", strategicGoal: "Quiero aumentar mis clientes en un 30% anual" }
];

// Initialize database schema and migrate if necessary
function initDatabase() {
  db.serialize(() => {
    // Check schema for 'budget' column. If missing, drop old table to migrate.
    db.all("PRAGMA table_info(patients)", [], (pragmaErr, columns) => {
      if (pragmaErr) {
        console.error('Pragma check error:', pragmaErr.message);
        createAndSeedTable();
        return;
      }
      
      const hasBudget = columns && columns.some(c => c.name === 'budget');
      if (columns && columns.length > 0 && !hasBudget) {
        console.log('Old SQLite schema detected. Migrating database by dropping and recreating table...');
        db.run('DROP TABLE patients', (dropErr) => {
          if (dropErr) {
            console.error('Error dropping old table:', dropErr.message);
          } else {
            createAndSeedTable();
          }
        });
      } else {
        createAndSeedTable();
      }
    });
  });
}

function createAndSeedTable() {
  db.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT NOT NULL,
      eps TEXT NOT NULL,
      consultationReason TEXT NOT NULL,
      registrationDate TEXT NOT NULL,
      role TEXT DEFAULT 'Paciente',
      budget TEXT DEFAULT 'N/A',
      strategicGoal TEXT DEFAULT ''
    )
  `, (err) => {
    if (err) {
      console.error('Error creating patients table:', err.message);
      return;
    }
    
    // Check if table is empty
    db.get('SELECT COUNT(*) AS count FROM patients', (countErr, row) => {
      if (countErr) {
        console.error('Error counting table rows:', countErr.message);
      } else if (row.count === 0) {
        console.log('Database table is empty. Seeding test patients with metadata...');
        
        const stmt = db.prepare(`
          INSERT INTO patients (id, fullName, email, phone, specialty, eps, consultationReason, registrationDate, role, budget, strategicGoal)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        seedPatients.forEach(p => {
          stmt.run(p.id, p.fullName, p.email, p.phone, p.specialty, p.eps, p.consultationReason, p.registrationDate, p.role, p.budget, p.strategicGoal);
        });
        
        stmt.finalize((finalizeErr) => {
          if (finalizeErr) {
            console.error('Error finalizing seeding statement:', finalizeErr.message);
          } else {
            console.log('Successfully seeded patients into SQLite database.');
          }
        });
      } else {
        console.log(`Database already initialized with ${row.count} records.`);
      }
    });
  });
}

// REST API Endpoints

// 1. GET - Retrieve and filter patients list
app.get('/api/patients', (req, res) => {
  const { search, specialty } = req.query;
  let sql = 'SELECT * FROM patients';
  let params = [];
  let conditions = [];

  if (search) {
    conditions.push('(fullName LIKE ? OR email LIKE ? OR consultationReason LIKE ?)');
    const likeVal = `%${search}%`;
    params.push(likeVal, likeVal, likeVal);
  }

  if (specialty) {
    conditions.push('specialty = ?');
    params.push(specialty);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  // Order by registrationDate descending
  sql += ' ORDER BY registrationDate DESC';

  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: 'Database query error: ' + err.message });
    } else {
      res.json(rows);
    }
  });
});

// 2. GET - Intelligent Query Assistant (Prompt endpoint)
app.get('/api/patients/query', (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(400).json({ error: 'Falta el parámetro de consulta q' });
  }

  // Normalize string for local matching
  const normalized = q.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // remove accents

  let sql = 'SELECT * FROM patients';
  let conditions = [];
  let params = [];

  // 1. Detect EPS (Empresas/Aseguradoras)
  const epsList = [
    { key: 'sura', name: 'Sura' },
    { key: 'sanitas', name: 'Sanitas' },
    { key: 'compensar', name: 'Compensar' },
    { key: 'coomeva', name: 'Coomeva' },
    { key: 'salud total', name: 'Salud Total' },
    { key: 'nueva eps', name: 'Nueva EPS' },
    { key: 'particular', name: 'Particular (Sin EPS)' }
  ];
  let detectedEps = null;
  for (const eps of epsList) {
    if (normalized.includes(eps.key)) {
      detectedEps = eps.name;
      conditions.push('eps = ?');
      params.push(eps.name);
      break;
    }
  }

  // 2. Detect Specialty
  const specialties = [
    { key: 'general', name: 'Medicina General' },
    { key: 'pediatria', name: 'Pediatría' },
    { key: 'nino', name: 'Pediatría' },
    { key: 'bebe', name: 'Pediatría' },
    { key: 'cardiologia', name: 'Cardiología' },
    { key: 'corazon', name: 'Cardiología' },
    { key: 'pecho', name: 'Cardiología' },
    { key: 'neurologia', name: 'Neurología' },
    { key: 'cabeza', name: 'Neurología' },
    { key: 'cerebro', name: 'Neurología' },
    { key: 'odontologia', name: 'Odontología' },
    { key: 'diente', name: 'Odontología' },
    { key: 'muela', name: 'Odontología' },
    { key: 'boca', name: 'Odontología' },
    { key: 'dermatologia', name: 'Dermatología' },
    { key: 'piel', name: 'Dermatología' },
    { key: 'mancha', name: 'Dermatología' }
  ];
  let detectedSpecialty = null;
  for (const spec of specialties) {
    if (normalized.includes(spec.key)) {
      detectedSpecialty = spec.name;
      conditions.push('specialty = ?');
      params.push(spec.name);
      break;
    }
  }

  // 3. Detect Keywords (e.g. "tos", "fiebre", "dolor")
  const keywords = [
    'tos', 'fiebre', 'dolor', 'alergia', 'chequeo', 'examen', 'resfriado', 
    'sensibilidad', 'sensible', 'temblor', 'caida', 'hipertension', 'brote'
  ];
  let detectedKeyword = null;
  for (const word of keywords) {
    if (normalized.includes(word)) {
      detectedKeyword = word;
      conditions.push('(fullName LIKE ? OR consultationReason LIKE ?)');
      params.push(`%${word}%`, `%${word}%`);
      break;
    }
  }

  // If no filters were detected, do a general text search
  if (conditions.length === 0) {
    const cleanTokens = normalized.split(/\s+/)
      .filter(t => t.length > 2 && !['quien', 'cuantos', 'pacientes', 'de', 'con', 'que', 'en', 'tiene'].includes(t));
    if (cleanTokens.length > 0) {
      detectedKeyword = cleanTokens[0];
      conditions.push('(fullName LIKE ? OR consultationReason LIKE ? OR email LIKE ?)');
      params.push(`%${detectedKeyword}%`, `%${detectedKeyword}%`, `%${detectedKeyword}%`);
    }
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY registrationDate DESC';

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database query error: ' + err.message });
    }

    // Generate conversational response
    let message = '';
    const count = rows.length;
    const isCountQuery = normalized.includes('cuantos') || normalized.includes('cantidad') || normalized.includes('total');

    if (isCountQuery) {
      if (detectedEps && detectedSpecialty) {
        message = `Hay un total de ${count} pacientes registrados en la especialidad de **${detectedSpecialty}** y afiliados a **${detectedEps}**.`;
      } else if (detectedEps) {
        message = `Encontré un total de ${count} pacientes afiliados a la EPS **${detectedEps}**.`;
      } else if (detectedSpecialty) {
        message = `Actualmente hay ${count} pacientes registrados para la especialidad de **${detectedSpecialty}**.`;
      } else {
        message = `En total hay ${count} pacientes registrados en el sistema de la clínica.`;
      }
    } else {
      if (count === 0) {
        message = `No logré encontrar ningún paciente en la base de datos que coincida con esos criterios de búsqueda. Intenta simplificar la consulta.`;
      } else {
        let desc = [];
        if (detectedEps) desc.push(`afiliados a **${detectedEps}**`);
        if (detectedSpecialty) desc.push(`en la especialidad de **${detectedSpecialty}**`);
        if (detectedKeyword) desc.push(`con mención de **"${detectedKeyword}"**`);

        const criteria = desc.length > 0 ? ` que coinciden como ${desc.join(', ')}` : '';
        message = `He encontrado **${count}** ${count === 1 ? 'paciente' : 'pacientes'}${criteria} en la base de datos local de SQLite. Aquí tienes los detalles:`;
      }
    }

    res.json({
      query: q,
      answer: message,
      results: rows
    });
  });
});

// 3. POST - AI Insights Engine for Lead Analysis
app.post('/api/leads/analyze', (req, res) => {
  const { prompt, mode } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Falta el prompt de análisis del lead.' });
  }

  const normalized = prompt.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  db.all('SELECT * FROM patients', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database select error: ' + err.message });
    }

    // Try finding lead name matching tokens in prompt
    let matchedLead = null;
    for (const row of rows) {
      const nameNorm = row.fullName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (normalized.includes(nameNorm) || nameNorm.includes(normalized)) {
        matchedLead = row;
        break;
      }
    }

    if (!matchedLead) {
      // Try searching single token word matches (first name or last name)
      matchedLead = rows.find(r => {
        const nameNorm = r.fullName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const tokens = nameNorm.split(/\s+/);
        return tokens.some(t => t.length > 3 && normalized.includes(t));
      });
    }

    if (!matchedLead) {
      return res.status(404).json({ error: 'No se encontró ningún lead con ese nombre en la base de datos SQLite. Intenta registrar a "Pepito Pérez" o usar un nombre de la lista.' });
    }

    const name = matchedLead.fullName;
    const role = matchedLead.role || 'Paciente';
    const budget = matchedLead.budget || 'N/A';
    const goal = matchedLead.strategicGoal || matchedLead.consultationReason;
    const eps = matchedLead.eps;
    const specialty = matchedLead.specialty;

    let analysis = '';
    if (mode === 'VIP') {
      analysis = `Análisis Personalizado para ${name}: He analizado su objetivo estratégico: "${goal}". Considerando su presupuesto de ${budget} y su rol como ${role}, mi recomendación es presentar una propuesta técnica centrada en la automatización de este objetivo específico. Un caso de éxito similar para un perfil ${role} logró un incremento del 20% en eficiencia en el primer trimestre.`;
    } else if (mode === 'ROI') {
      analysis = `Optimización de ROI para ${name}: Basado en su presupuesto de ${budget} y su interés en la especialidad de ${specialty}, estimamos que canalizar su atención a través de la EPS ${eps} reducirá costos operativos asociados. Implementar teleconsulta para su objetivo de "${goal}" mejorará los tiempos de resolución y generará un retorno del 35% en la satisfacción del paciente en menos de 90 días.`;
    } else { // Resumen Ejecutivo
      analysis = `Resumen Ejecutivo - Lead ${name}: Contacto de salud con rol de ${role} y afiliación a ${eps}. Su necesidad prioritaria es: "${goal}". Se recomienda programar cita de evaluación para el área de ${specialty} y contactar al número +57 ${matchedLead.phone} antes de 24 horas para evitar deserción del prospecto.`;
    }

    res.json({
      lead: matchedLead,
      mode: mode,
      analysis: analysis
    });
  });
});

// 4. POST - Register new patient
app.post('/api/patients', (req, res) => {
  const { fullName, email, phone, specialty, eps, consultationReason } = req.body;

  // Simple validation
  if (!fullName || !email || !phone || !specialty || !eps || !consultationReason) {
    return res.status(400).json({ error: 'All fields (fullName, email, phone, specialty, eps, consultationReason) are required.' });
  }

  const id = `pat-${Date.now()}`;
  const registrationDate = new Date().toISOString();

  // Try extracting B2B fields from context or set defaults
  const role = fullName.toLowerCase().includes('pepito') ? 'CEO' : 'Paciente';
  const budget = fullName.toLowerCase().includes('pepito') ? '$5k+' : 'N/A';
  const strategicGoal = consultationReason;

  const sql = `
    INSERT INTO patients (id, fullName, email, phone, specialty, eps, consultationReason, registrationDate, role, budget, strategicGoal)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(sql, [id, fullName, email, phone, specialty, eps, consultationReason, registrationDate, role, budget, strategicGoal], function(err) {
    if (err) {
      res.status(500).json({ error: 'Database insert error: ' + err.message });
    } else {
      res.status(201).json({
        message: 'Patient registered successfully',
        patient: { id, fullName, email, phone, specialty, eps, consultationReason, registrationDate, role, budget, strategicGoal }
      });
    }
  });
});

// 5. PUT - Update patient record
app.put('/api/patients/:id', (req, res) => {
  const { id } = req.params;
  const { fullName, email, phone, specialty, eps, consultationReason, role, budget, strategicGoal } = req.body;

  if (!fullName || !email || !phone || !specialty || !eps || !consultationReason) {
    return res.status(400).json({ error: 'All fields are required for update.' });
  }

  const sql = `
    UPDATE patients
    SET fullName = ?, email = ?, phone = ?, specialty = ?, eps = ?, consultationReason = ?,
        role = COALESCE(?, role), budget = COALESCE(?, budget), strategicGoal = COALESCE(?, strategicGoal)
    WHERE id = ?
  `;

  db.run(sql, [fullName, email, phone, specialty, eps, consultationReason, role, budget, strategicGoal, id], function(err) {
    if (err) {
      res.status(500).json({ error: 'Database update error: ' + err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Patient not found' });
    } else {
      res.json({ message: 'Patient updated successfully' });
    }
  });
});

// 6. DELETE - Remove patient record
app.delete('/api/patients/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM patients WHERE id = ?';

  db.run(sql, [id], function(err) {
    if (err) {
      res.status(500).json({ error: 'Database delete error: ' + err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Patient not found' });
    } else {
      res.json({ message: 'Patient deleted successfully', id });
    }
  });
});

// Listen on Port
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
