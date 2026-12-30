variable "github_repo" {
  type        = string
  description = "OIDC で信用する GitHub リポジトリ（持ち主/名前）"
  default     = "Fukue-t/cicd-practice"
}

variable "site_bucket_name" {
  type        = string
  description = "静的サイトの HTML を置く S3 バケットの名前"
  default     = "cicd-practice-site-xyps6zwj"
}