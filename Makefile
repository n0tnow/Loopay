.PHONY: help install build dev test clean seed localnet-start localnet-stop localnet-reset deploy

help: ## Show this help message
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-20s %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

build: ## Build all packages
	npm run build

dev: ## Start development mode
	npm run dev

test: ## Run tests
	npm run test

clean: ## Clean build artifacts
	rm -rf node_modules packages/*/node_modules apps/*/node_modules tools/node_modules
	rm -rf packages/*/dist apps/*/dist apps/*/.next tools/dist
	rm -rf artifacts

seed: ## Seed LocalNet with demo data
	npm run seed

localnet-start: ## Start AlgoKit LocalNet
	algokit localnet start

localnet-stop: ## Stop AlgoKit LocalNet
	algokit localnet stop

localnet-reset: ## Reset AlgoKit LocalNet
	algokit localnet reset

deploy: ## Deploy contracts to LocalNet
	npm run contracts:deploy

full-setup: localnet-start install build deploy seed ## Full setup: start localnet, install, build, deploy, seed

quick-start: install seed dev ## Quick start for development