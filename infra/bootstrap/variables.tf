variable "resource_group_name" {
  type    = string
  default = "rg-bhasha-staging"
}

variable "tags" {
  type = map(string)
  default = {
    env     = "staging"
    project = "bhasha-abhyasa"
  }
}
