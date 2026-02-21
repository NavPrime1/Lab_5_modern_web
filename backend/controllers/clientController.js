import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const loadClients = () => {
  const dataPath = path.join(__dirname, "..", "data", "clients.json");
  const raw = fs.readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const saveClients = (clients) => {
  const dataPath = path.join(__dirname, "..", "data", "clients.json");
  fs.writeFileSync(dataPath, JSON.stringify(clients, null, 2), "utf-8");
};

const findClientById = (clients, id) =>
  clients.find(c => String(c.id) === String(id));

const getNextClientId = (clients) => {
  if (clients.length === 0) return 101;
  const maxId = Math.max(...clients.map(c => c.id));
  return maxId + 1;
};

export const renderHome = (req, res) => {
  res.render("pages/home", {
    pageTitle: "Home",
    message:
      "This portal demonstrates dynamic server-side rendering using EJS layouts and partials. JSON APIs are available for an AngularJS frontend that will be added later.",
    now: new Date().toLocaleString()
  });
};

export const renderClientsList = (req, res) => {
  const clients = loadClients();

  res.render("pages/clients", {
    pageTitle: "Clients",
    clients,
    totalClients: clients.length,
    now: new Date().toLocaleString()
  });
};

export const renderClientDetails = (req, res) => {
  const clients = loadClients();
  const client = findClientById(clients, req.params.id);
  if (!client) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  res.render("pages/clientDetails", {
    pageTitle: "Client Profile",
    client,
    now: new Date().toLocaleString()
  });
};

export const apiGetClients = (req, res) => {
  const clients = loadClients();
  res.json({ total: clients.length, clients });
};

export const apiGetClientById = (req, res) => {
  const clients = loadClients();
  const client = findClientById(clients, req.params.id);

  if (!client) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }

  res.json({ client });
};

export const renderCreateClient = (req, res) => {
  res.render("pages/createClient", {
    pageTitle: "Add New Client",
    now: new Date().toLocaleString()
  });
};

export const handleCreateClient = (req, res) => {
  const clients = loadClients();
  const { fullName, email, riskCategory } = req.body;

  if (!fullName || !email || !riskCategory) {
    return res.status(400).render("pages/createClient", {
      pageTitle: "Add New Client",
      error: "All fields are required.",
      now: new Date().toLocaleString()
    });
  }

  const newClient = {
    id: getNextClientId(clients),
    fullName,
    email,
    riskCategory,
    createdDate: new Date().toISOString().split('T')[0]
  };

  clients.push(newClient);
  saveClients(clients);

  res.redirect("/clients");
};

export const renderEditClient = (req, res) => {
  const clients = loadClients();
  const client = findClientById(clients, req.params.id);

  if (!client) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  res.render("pages/editClient", {
    pageTitle: "Edit Client",
    client,
    now: new Date().toLocaleString()
  });
};

export const handleUpdateClient = (req, res) => {
  const clients = loadClients();
  const clientIndex = clients.findIndex(c => String(c.id) === String(req.params.id));

  if (clientIndex === -1) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  const { fullName, email, riskCategory } = req.body;

  if (!fullName || !email || !riskCategory) {
    return res.status(400).render("pages/editClient", {
      pageTitle: "Edit Client",
      client: clients[clientIndex],
      error: "All fields are required.",
      now: new Date().toLocaleString()
    });
  }

  clients[clientIndex] = {
    ...clients[clientIndex],
    fullName,
    email,
    riskCategory
  };

  saveClients(clients);
  res.redirect(`/clients/${req.params.id}`);
};

export const handleDeleteClient = (req, res) => {
  const clients = loadClients();
  const clientIndex = clients.findIndex(c => String(c.id) === String(req.params.id));

  if (clientIndex === -1) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  clients.splice(clientIndex, 1);
  saveClients(clients);

  res.redirect("/clients");
};
