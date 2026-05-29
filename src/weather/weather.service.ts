import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async getWeather(city: string) {
    const cacheKey = `weather:${city.toLowerCase()}`;

    const cached = await this.cacheManager.get(cacheKey);

    if (cached) {
      console.log('FROM CACHE');
      return cached;
    }

    const baseUrl = this.configService.get('WEATHER_BASE_URL');
    const apiKey = this.configService.get('WEATHER_API_KEY');

    const date = new Date().toISOString().split('T')[0];

    const response = await firstValueFrom(
      this.httpService.get(
        `${baseUrl}/${city}/${date}?key=${apiKey}&include=current`,
      ),
    );

    await this.cacheManager.set(cacheKey, response.data, 60000);

    console.log('FROM API');

    return response.data;
  }
}
