package com.axemax.studio.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Opening the API's base URL in a browser shows the API docs instead of a blank 403. */
@Controller
class RootRedirectController {
    @GetMapping("/")
    String root() {
        return "redirect:/swagger-ui/index.html";
    }
}
