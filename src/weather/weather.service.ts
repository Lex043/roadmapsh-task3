import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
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
    if (!city) {
      throw new BadRequestException('City is required');
    }

    const cacheKey = `weather:${city.toLowerCase()}`;

    const cached = await this.cacheManager.get(cacheKey);

    if (cached) {
      console.log('CACHE HIT');
      return cached;
    }

    console.log('FETCHING FROM API');

    try {
      const baseUrl = this.configService.get<string>('WEATHER_BASE_URL');
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');

      const date = new Date().toISOString().split('T')[0];

      const response = await firstValueFrom(
        this.httpService.get(
          `${baseUrl}/${city}/${date}?key=${apiKey}&include=current`,
          {
            timeout: 5000,
          },
        ),
      );

      await this.cacheManager.set(cacheKey, response.data, 60000);

      return response.data;
    } catch (error) {
      console.error(error);

      throw new ServiceUnavailableException('Weather provider unavailable');
    }
  }
}
