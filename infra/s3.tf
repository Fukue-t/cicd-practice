resource "aws_s3_bucket" "site" {
  bucket = var.site_bucket_name
  
  tags = {
    Project = "cicd-practice"
  }
}