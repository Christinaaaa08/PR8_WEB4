import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post
} from "@nestjs/common"
import { WarehousesService } from "./warehouses.service.js"
import { CreateWarehouseDto } from "./dto/create-warehouse.dto.js"
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto.js"

@Controller("warehouses")
export class WarehousesController {
    constructor(private warehousesService: WarehousesService) {}

    @Get()
    findAll() {
        return this.warehousesService.findAll()
    }

    @Get(":id")
    findOne(@Param("id", ParseUUIDPipe) id: string) {
        return this.warehousesService.findOne(id)
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateWarehouseDto) {
        return this.warehousesService.create(dto)
    }

    @Patch(":id")
    update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateWarehouseDto) {
        return this.warehousesService.update(id, dto)
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        await this.warehousesService.remove(id)
    }
}
