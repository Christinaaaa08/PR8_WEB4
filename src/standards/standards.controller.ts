import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Post
} from "@nestjs/common"
import { StandardsService } from "./standards.service.js"
import { CreateStandardDto } from "./dto/create-standard.dto.js"

@Controller("standards")
export class StandardsController {
    constructor(private standardsService: StandardsService) {}

    @Get()
    findAll() {
        return this.standardsService.findAll()
    }

    @Get(":id")
    findOne(@Param("id", ParseUUIDPipe) id: string) {
        return this.standardsService.findOne(id)
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateStandardDto) {
        return this.standardsService.create(dto)
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        await this.standardsService.remove(id)
    }
}
