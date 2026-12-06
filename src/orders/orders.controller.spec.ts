import { Test, TestingModule } from "@nestjs/testing"
import { OrdersController } from "./orders.controller.js"
import { OrdersService } from "./orders.service.js"

describe("OrdersController", () => {
    let controller: OrdersController
    const service = {
        findAll: vi.fn(() => []),
        findOne: vi.fn(),
        createOrder: vi.fn(async dto => ({ id: "ord-1", ...dto }))
    }

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            controllers: [OrdersController],
            providers: [{ provide: OrdersService, useValue: service }]
        }).compile()
        controller = moduleRef.get(OrdersController)
    })

    it("findAll повертає список", () => {
        expect(controller.findAll()).toEqual([])
    })

    it("createOrder передає DTO сервісу", async () => {
        await expect(controller.createOrder({ materialId: "m1", quantity: 2 })).resolves.toMatchObject({
            id: "ord-1",
            materialId: "m1"
        })
    })
})
