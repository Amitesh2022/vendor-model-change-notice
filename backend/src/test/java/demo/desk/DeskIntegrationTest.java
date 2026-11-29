package demo.desk;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import java.net.URI;
import java.net.http.*;
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties="spring.datasource.url=jdbc:h2:mem:desk;DB_CLOSE_DELAY=-1")
class DeskIntegrationTest {
 @LocalServerPort int port;
 HttpResponse<String> send(String method,String path,String body) throws Exception {
  var req=HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api"+path)).header("Content-Type","application/json")
   .method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(body)).build();
  return HttpClient.newHttpClient().send(req,HttpResponse.BodyHandlers.ofString());
 }
 String input(String title,String stage){return """
 {"title":"%s","owner":"Sample team","category":"Model version","stage":"%s","context":"CHANGE-27","due":"2027-03-02","notes":"The reviewer confirmed the submitted evidence","amount":3}
 """.formatted(title,stage);}
 @Test void healthAndSeedSearch() throws Exception {
  assertEquals(200,send("GET","/health",null).statusCode());
  assertTrue(send("GET","/records?q=Support",null).body().contains("Support summary release"));
  assertEquals("[]",send("GET","/records?q=no-such-record",null).body());
 }
 @Test void createAndFind() throws Exception {
  var created=send("POST","/records",input("Unique evidence record","Received"));
  assertEquals(201,created.statusCode());
  assertEquals(409,send("POST","/records",input("Duplicate record","Received")).statusCode());
  assertTrue(send("GET","/records?q=unique%20evidence",null).body().contains("Unique evidence record"));
 }
 @Test void updateAndValidate() throws Exception {
  assertEquals(400,send("POST","/records","{}").statusCode());
  assertEquals(400,send("POST","/records",input("Invalid stage","Unknown")).statusCode());
  assertEquals(404,send("PUT","/records/missing",input("Missing record","Received")).statusCode());
  assertEquals(400,send("POST","/records",input("Out of range","Received").replace("\"amount\":3","\"amount\":81")).statusCode());
  assertEquals(400,send("POST","/records",input("Missing close evidence","Accepted").replace("\"amount\":3","\"amount\":0").replace("The reviewer confirmed the submitted evidence","Too short")).statusCode());
  assertEquals(400,send("POST","/records",input("Invalid reference","Received").replace("CHANGE-27","NOT-A-REFERENCE")).statusCode());
  var gate=send("POST","/records",input("Ineligible closeout","Accepted").replace("\"amount\":3","\"amount\":2"));
  assertEquals(400,gate.statusCode());
  assertTrue(gate.body().contains("Collect all team acknowledgements before accepting the change."));
  var updated=send("PUT","/records/2",input("Revised evidence","Accepted").replace("CHANGE-27","CHANGE-18").replace("\"amount\":3","\"amount\":0"));
  assertEquals(200,updated.statusCode());
  assertTrue(updated.body().contains("Revised evidence"));
 }
}
