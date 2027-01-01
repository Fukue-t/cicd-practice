output "ecr_repository_url" {
  value = aws_ecr_repository.app.repository_url
}

output "ecs_deploy_role_arn" {
  value = aws_iam_role.ecs_deploy.arn
}

output "staging_url" {
  value = "http://${aws_lb.app.dns_name}:8080"
}

output "production_url" {
  value = "http://${aws_lb.app.dns_name}"
}