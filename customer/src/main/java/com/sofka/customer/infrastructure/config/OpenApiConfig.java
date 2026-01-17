package com.sofka.customer.infrastructure.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

        @Value("${server.port:8081}")
        private String serverPort;

        @Bean
        public OpenAPI customOpenAPI() {
                return new OpenAPI()
                                .info(new Info()
                                                .title("Customer API")
                                                .version("1.0.0")
                                                .description("API REST para gestión de Clientes y Personas - Prueba Técnica Sofka")
                                                .contact(new Contact()
                                                                .name("Dannyel Alulema")
                                                                .email("dannyel.alulema@example.com"))
                                                .license(new License()
                                                                .name("MIT License")
                                                                .url("https://opensource.org/licenses/MIT")))
                                .servers(List.of(
                                                new Server().url("http://localhost:" + serverPort)
                                                                .description("Local Development"),
                                                new Server().url("http://customer-service:8081")
                                                                .description("Docker Environment")));
        }
}
