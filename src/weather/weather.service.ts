import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getWeather(city: string) {
    const baseUrl = this.configService.get('WEATHER_BASE_URL');
    const apiKey = this.configService.get('WEATHER_API_KEY');
    const date = new Date().toISOString().split('T')[0];
    const response = await firstValueFrom(
      this.httpService.get(
        `${baseUrl}/${city}/${date}?key=${apiKey}&include=current`,
      ),
    );
    return response.data;
  }
}
