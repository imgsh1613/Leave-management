#!/bin/bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d '{"username":"employee1","password":"employee@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
curl -s -w "\nHTTP_STATUS: %{http_code}\n" -X GET http://localhost:8080/api/employee/balance -H "Authorization: Bearer $TOKEN"
echo "\n---"
ADMIN_TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
curl -s -w "\nHTTP_STATUS: %{http_code}\n" -X GET http://localhost:8080/api/admin/employees -H "Authorization: Bearer $ADMIN_TOKEN"
