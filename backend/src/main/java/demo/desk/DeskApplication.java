package demo.desk;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import java.time.LocalDate;
@SpringBootApplication
public class DeskApplication {
 public static void main(String[] args) { SpringApplication.run(DeskApplication.class,args); }
 @Bean CommandLineRunner seed(DeskRepository repo) {
  return args -> { if (repo.all().isEmpty()) {
  repo.insert("1",new DeskRecord.Input("Support summary release","Support operations","Model version","Received","CHANGE-17",LocalDate.now().plusDays(2),"Ask the support leads to review the release notes and affected queues.",3));
  repo.insert("2",new DeskRecord.Input("Renewal reporting schedule","Vendor desk","Service terms","Impact review","CHANGE-18",LocalDate.now().plusDays(6),"Compare the reporting date with the existing agreement schedule.",2));
  repo.insert("3",new DeskRecord.Input("Attachment retention update","Data stewardship","Data handling","Accepted","CHANGE-19",LocalDate.now().plusDays(10),"Service and stewardship confirmed the new period in a test workspace.",0));
  repo.insert("4",new DeskRecord.Input("Classification model revision","Service assurance","Model version","Received","CHANGE-21",LocalDate.now().plusDays(14),"Get the service leads to assess the impact on the sample routing flow.",1));
  repo.insert("5",new DeskRecord.Input("Service credit wording","Vendor desk","Service terms","Impact review","CHANGE-22",LocalDate.now().plusDays(18),"Check who needs to review the revised credit terms before rollout.",4));
  repo.insert("6",new DeskRecord.Input("Regional routing change","Data stewardship","Data handling","Accepted","CHANGE-23",LocalDate.now().plusDays(22),"Reviewed the listed processing region and recorded both acknowledgements.",0));
  }};
 }
}
