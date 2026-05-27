import { Controller, Get, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  @Get()
  getCurrentWeather(@Query('city') city: string) {
    return this.weatherService.getWeather(city);
  }
}
