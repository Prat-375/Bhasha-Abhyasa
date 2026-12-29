terraform {
  backend "azurerm" {
    resource_group_name = "rg-bhasha-staging"
    container_name      = "tfstate"
    key                 = "bootstrap.tfstate"
    use_azuread_auth    = true # Entra login, no storage keys
  }
}
