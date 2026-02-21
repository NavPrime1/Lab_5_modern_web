import express from "express";
import {
  renderHome,
  renderClientsList,
  renderClientDetails,
  renderCreateClient,
  handleCreateClient,
  renderEditClient,
  handleUpdateClient,
  handleDeleteClient,
  apiGetClients,
  apiGetClientById
} from "../controllers/clientController.js";

const router = express.Router();

router.get("/", renderHome);
router.get("/clients", renderClientsList);
router.get("/clients/new", renderCreateClient);
router.post("/clients/new", handleCreateClient);
router.get("/clients/:id/edit", renderEditClient);
router.post("/clients/:id/edit", handleUpdateClient);
router.post("/clients/:id/delete", handleDeleteClient);
router.get("/clients/:id", renderClientDetails);

router.get("/api/clients", apiGetClients);
router.get("/api/clients/:id", apiGetClientById);

export default router;
