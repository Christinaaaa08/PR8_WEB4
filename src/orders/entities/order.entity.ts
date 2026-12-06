export class Order {
    id: string
    materialId: string
    sku: string
    materialTitle: string
    unitOfMeasure: string
    unitPrice: number
    quantity: number
    totalWeightKg: number
    subtotal: number
    vat: number
    vatPercent: number
    totalAmount: number
    currency: string
    status: string
    createdAt: string
}
