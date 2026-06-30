FROM eclipse-temurin:21-jre
WORKDIR /opt/h2

ADD https://repo1.maven.org/maven2/com/h2database/h2/2.4.240/h2-2.4.240.jar /opt/h2/h2.jar

VOLUME ["/h2-data"]

EXPOSE 1521 8082

ENTRYPOINT ["java", "-cp", "/opt/h2/h2.jar", "org.h2.tools.Server", "-tcp", "-tcpAllowOthers", "-tcpPort", "1521", "-web", "-webAllowOthers", "-webPort", "8082", "-ifNotExists", "-baseDir", "/h2-data"]

