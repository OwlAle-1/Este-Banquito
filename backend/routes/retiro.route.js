import { Router } from "express";
import { RetirarSaldo } from "../controllers/retiro.controller.js";

const router = Router();

router.post("/", RetirarSaldo);

export default router;