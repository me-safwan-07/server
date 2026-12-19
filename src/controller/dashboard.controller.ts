import { Controller, Get, Header, Redirect, Req, Res } from '@nestjs/common'
import { APP_HOMEPAGE_URL } from "@environments";

@Controller()
export class DashboardController {
    private runtimeConfig() {
        return {
            homepageURL: APP_HOMEPAGE_URL,
            websiteURL: APP_HOMEPAGE_URL, 
        }
    }


    @Get('/api/config')
    config() {
        return this.runtimeConfig()
    }
    
}