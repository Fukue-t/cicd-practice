output "ecr_repository_url" {
  value = aws_ecr_repository.app.repository_url
}

output "ecs_deploy_role_arn" {
  value = aws_iam_role.ecs_deploy.arn
}