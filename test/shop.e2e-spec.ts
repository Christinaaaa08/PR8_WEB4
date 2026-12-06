import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication, ValidationPipe } from "@nestjs/common"
import request from "supertest"
import { App } from "supertest/types.js"
import { AppModule } from "./../src/app.module.js"

describe("Матеріали / склади / стандарти / паспорти (e2e)", () => {
    let app: INestApplication<App>

    beforeAll(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            imports: [AppModule]
        }).compile()
        app = moduleRef.createNestApplication()
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true
            })
        )
        await app.init()
    })

    afterAll(async () => {
        await app.close()
    })

    it("1:M, M:N, 1:1 та фільтрація QueryBuilder", async () => {
        const server = app.getHttpServer()
        const stamp = Date.now()

        const warehouse = await request(server)
            .post("/warehouses")
            .send({ name: `E2E склад ${stamp}`, city: "Одеса" })
            .expect(201)

        const code = `ДСТУ E2E-${stamp}`
        const material = await request(server)
            .post("/materials")
            .send({
                sku: `e2e-${stamp}`,
                title: `E2E суміш ${stamp}`,
                price: 99.9,
                unitOfMeasure: "kg",
                stockQuantity: 10,
                weightPerUnitKg: 1,
                warehouseId: warehouse.body.id,
                standards: [code, "EN 998-1"]
            })
            .expect(201)
        expect(material.body.sku).toBe(`E2E-${stamp}`)

        await request(server)
            .put(`/materials/${material.body.id}/safety-sheet`)
            .send({ hazardClass: 4, storageConditions: "Сухе місце" })
            .expect(200)

        const found = await request(server).get(`/materials/${material.body.id}`).expect(200)
        expect(found.body.warehouse.id).toBe(warehouse.body.id)
        expect(found.body.safetySheet.hazardClass).toBe(4)
        expect(found.body.standards.map((s: { code: string }) => s.code)).toEqual(
            expect.arrayContaining([code, "EN 998-1"])
        )

        const filtered = await request(server)
            .get("/materials")
            .query({ standard: code.toLowerCase() })
            .expect(200)
        expect(filtered.body.meta.total).toBe(1)
        expect(filtered.body.data[0].standards).toHaveLength(2)

        await request(server)
            .patch(`/materials/${material.body.id}/stock`)
            .send({ quantity: 50, operation: "decrease" })
            .expect(400)

        await request(server)
            .post("/materials")
            .send({
                sku: "",
                title: "x",
                price: 1,
                unitOfMeasure: "bag",
                weightPerUnitKg: 1
            })
            .expect(400)

        await request(server).delete(`/warehouses/${warehouse.body.id}`).expect(204)
        const orphan = await request(server).get(`/materials/${material.body.id}`).expect(200)
        expect(orphan.body.warehouse).toBeNull()

        await request(server).delete(`/materials/${material.body.id}`).expect(204)
    })
})
