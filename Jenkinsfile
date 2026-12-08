pipeline{
    agent any
    stages{
        stage('git fetch'){
            steps{
                git branch: 'main', credentialsId: 'github-pat', url: 'https://github.com/AjayNS12122006/Projectpulse.git'
            }
        }
        stage('Build'){
            steps{
                sh 'docker compose -f docker-compose.yml build'
            }

        }
        stage('compsoe up'){
            steps{
                sh 'docker compose up -d'
            }
        }
        stage('check'){
            steps{
                sh 'sleep 10'
                sh 'curl -f http://host.docker.internal:3000'
            }

        }
        
        stage('docker login'){
            steps{
                withCredentials([usernamePassword(credentialsId: 'dockerhub-pat', passwordVariable: 'docker_pass', usernameVariable: 'Docker_user')]) {
                sh 'echo "$docker_pass" | docker login -u $Docker_user --password-stdin'

                sh 'docker tag projpulse-server:v1 $Docker_user/projectPulse-server:v1'
                sh 'docker tag projectpulse-client:v1 $Docker_user/projectPulse-client:v1'

                sh 'docker push $Docker_user/projectPulse-client:v1'
                sh 'docker push $Docker_user/projectPulse-server:v1'
}

            }
            
        }
        stage('docker logout'){
            steps{
            sh 'docker logout'
            }
    }
}
}
