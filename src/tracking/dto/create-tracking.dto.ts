import { createZodDto } from "nestjs-zod";
import z from "zod";

const CreateTrackingSchema = z.object({
    latitude: z.number({message: 'Latitude must be number',}).min(-90).max(90),
    longitude: z.number({message: 'Longitude must be number',}).min(-180).max(180),
})

export class CreateTrackingDto extends createZodDto(CreateTrackingSchema) {}