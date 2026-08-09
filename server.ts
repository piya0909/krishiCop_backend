import bodyParser from "body-parser"
import cors from "cors"
import express, { type Express, type Request, type Response } from "express"
import http from "http"
import morgan from "morgan"
import { loadConfig } from "./app/common/helper/config.helper"
loadConfig()

import errorHandler from "./app/common/middleware/error-handler.middleware"
import { initDB } from "./app/common/service/database.serivice"
import routes from "./app/routes"

const port = Number(process.env.PORT) || 5000

const app: Express = express()

/**
 * ✅ CORS CONFIG
 * Allow frontend running on localhost:3001
 */
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
)

app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.json())
app.use(express.json())
app.use(morgan("dev"))

const initApp = async (): Promise<void> => {
  // init mongodb
  await initDB()

  app.use("/api", routes)

  app.get("/", (req: Request, res: Response) => {
    res.send("Server is ready for production 🚀")
  })

  // error handler
  app.use(errorHandler)

  http.createServer(app).listen(port, () => {
    console.log(`Server is running on port ${port}`)
  })
}

void initApp()
