variable "github_repo" {
  type        = string
  description = "OIDC で信用する GitHub リポジトリ（持ち主@所有者ID/名前@リポジトリID）"
  default     = "Fukue-t@364473373/cicd-practice@1486693451"
}

variable "app_name" {
  type        = string
  description = "ECR・ECS・ALB などの名前に使う"
  default     = "cicd-practice"
}